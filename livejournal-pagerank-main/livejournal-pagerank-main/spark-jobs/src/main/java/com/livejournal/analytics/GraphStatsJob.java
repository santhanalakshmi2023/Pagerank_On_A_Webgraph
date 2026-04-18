package com.livejournal.analytics;

import org.apache.spark.api.java.*;
import org.apache.spark.SparkConf;
import scala.Tuple2;

import java.util.*;

public class GraphStatsJob {

    // ---------- FIX: Serializable Comparator ----------
    public static class SerializableComparator
            implements Comparator<Tuple2<String, Double>>, java.io.Serializable {

        @Override
        public int compare(Tuple2<String, Double> o1, Tuple2<String, Double> o2) {
            return Double.compare(o1._2, o2._2);
        }
    }
    // --------------------------------------------------

    public static void main(String[] args) throws Exception {

        if (args.length < 4) {
            System.err.println("Usage: GraphStatsJob <edgeInput> <rankInput> <outputStats> <outputDegrees>");
            System.exit(1);
        }

        String edgeInput = args[0];
        String rankInput = args[1];
        String outputStats = args[2];
        String outputDegrees = args[3];

        SparkConf conf = new SparkConf().setAppName("LiveJournal Graph Statistics");
        JavaSparkContext sc = new JavaSparkContext(conf);

        long startTime = System.currentTimeMillis();

        // --------------------------------------------------------
        // Load edges
        // --------------------------------------------------------
        JavaRDD<String> lines = sc.textFile(edgeInput);

        JavaPairRDD<String, String> edges = lines
                .filter(line -> !line.trim().isEmpty())
                .mapToPair(line -> {
                    String[] parts = line.split("\\s+");
                    return new Tuple2<>(parts[0], parts[1]);
                });

        // Total edges
        long totalEdges = edges.count();

        // Out-degree
        JavaPairRDD<String, Integer> outDegrees = edges
                .mapToPair(t -> new Tuple2<>(t._1, 1))
                .reduceByKey(Integer::sum);

        // In-degree
        JavaPairRDD<String, Integer> inDegrees = edges
                .mapToPair(t -> new Tuple2<>(t._2, 1))
                .reduceByKey(Integer::sum);

        // --------------------------------------------------------
        // Load PageRank values
        // --------------------------------------------------------
        JavaRDD<String> rankLines = sc.textFile(rankInput);

        JavaPairRDD<String, Double> ranks = rankLines
                .filter(line -> line.contains(","))
                .mapToPair(line -> {
                    String[] p = line.split(",");
                    return new Tuple2<>(p[0], Double.parseDouble(p[1]));
                });

        long totalNodes = ranks.count();

        // Average PageRank
        double totalRankSum = ranks.map(t -> t._2).reduce(Double::sum);
        double avgRank = totalRankSum / totalNodes;

        // ---------- FIXED TOP NODE (Serializable Comparator) ----------
        Tuple2<String, Double> topNode = ranks.max(new SerializableComparator());

        // Standard deviation
        double variance = ranks.map(t -> Math.pow(t._2 - avgRank, 2))
                .reduce(Double::sum) / totalNodes;
        double stdDev = Math.sqrt(variance);

        // Compute averages
        double avgIn = inDegrees.map(t -> t._2).reduce(Integer::sum) / (double) totalNodes;
        double avgOut = outDegrees.map(t -> t._2).reduce(Integer::sum) / (double) totalNodes;

        // --------------------------------------------------------
        // Save global graph statistics
        // --------------------------------------------------------
        List<String> stats = Arrays.asList(
                "totalNodes=" + totalNodes,
                "totalEdges=" + totalEdges,
                "avgRank=" + avgRank,
                "stdDev=" + stdDev,
                "topNode=" + topNode._1 + "," + topNode._2,
                "avgInDegree=" + avgIn,
                "avgOutDegree=" + avgOut,
                "timestamp=" + System.currentTimeMillis()
        );

        sc.parallelize(stats).saveAsTextFile(outputStats);

        // --------------------------------------------------------
        // Save degree distribution (node,inDegree,outDegree)
        // --------------------------------------------------------
        JavaPairRDD<String, Tuple2<Integer, Integer>> degrees =
                inDegrees.fullOuterJoin(outDegrees)
                        .mapValues(t -> new Tuple2<>(
                                t._1.orElse(0),
                                t._2.orElse(0)
                        ));

        degrees.map(t ->
                t._1 + "," + t._2._1 + "," + t._2._2
        ).saveAsTextFile(outputDegrees);

        sc.stop();

        long endTime = System.currentTimeMillis();
        System.out.println("GraphStatsJob FINISHED. Time(ms)=" + (endTime - startTime));
    }
}
