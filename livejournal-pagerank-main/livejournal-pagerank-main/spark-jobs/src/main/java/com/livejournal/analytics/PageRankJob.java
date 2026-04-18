package com.livejournal.analytics;

import org.apache.spark.api.java.*;
import org.apache.spark.api.java.function.*;
import org.apache.spark.SparkConf;
import scala.Tuple2;

import java.util.*;

public class PageRankJob {

    public static void main(String[] args) {

        if (args.length < 4) {
            System.err.println("Usage: PageRankJob <inputPath> <outputRanks> <outputConvergence> <dampingFactor>");
            System.exit(1);
        }

        String inputPath = args[0];
        String outputRanks = args[1];
        String outputConvergence = args[2];
        final double damping = Double.parseDouble(args[3]);

        SparkConf conf = new SparkConf().setAppName("LiveJournal PageRank");
        JavaSparkContext sc = new JavaSparkContext(conf);

        long startTime = System.currentTimeMillis();

        // Input format: fromNode toNode
        JavaRDD<String> lines = sc.textFile(inputPath);

        // Parse edges
        JavaPairRDD<String, String> edges = lines
                .filter(line -> !line.trim().isEmpty())
                .mapToPair(line -> {
                    String[] parts = line.trim().split("\\s+");
                    return new Tuple2<>(parts[0], parts[1]);
                });

        // Build adjacency list: node -> list of neighbors
        JavaPairRDD<String, Iterable<String>> links = edges.distinct().groupByKey().cache();

        // All nodes (from + to)
        JavaRDD<String> nodes = edges
                .flatMap(t -> Arrays.asList(t._1, t._2).iterator())
                .distinct()
                .cache();

        long totalNodes = nodes.count();

        // Initialize ranks to 1/N
        final double initialRank = 1.0 / (double) totalNodes;

        JavaPairRDD<String, Double> ranks = nodes.mapToPair(n -> new Tuple2<>(n, initialRank));

        int maxIterations = 20;
        double tolerance = 1e-6;

        List<String> convergenceLog = new ArrayList<>();

        for (int iter = 1; iter <= maxIterations; iter++) {

            // Join links with ranks
            JavaPairRDD<String, Tuple2<Iterable<String>, Double>> joined = links.join(ranks);

            // Distribute rank contributions
            JavaPairRDD<String, Double> contributions = joined.flatMapToPair(t -> {
                String node = t._1;
                Iterable<String> neighbors = t._2._1;
                Double rank = t._2._2;

                List<Tuple2<String, Double>> results = new ArrayList<>();
                int count = 0;
                for (String n : neighbors) {
                    count++;
                }
                if (count == 0) {
                    // Dangling node: no outgoing edges
                    // For simplicity, ignore redistribution
                    return results.iterator();
                }
                double share = rank / count;
                for (String n : neighbors) {
                    results.add(new Tuple2<>(n, share));
                }
                return results.iterator();
            });

            // New ranks
            JavaPairRDD<String, Double> newRanks = contributions
                    .reduceByKey(Double::sum)
                    .mapValues(sum -> (1 - damping) / totalNodes + damping * sum);

            // Compute convergence error (L1 difference)
            JavaPairRDD<String, Tuple2<Double, Double>> joinedRanks = ranks.join(newRanks);

            double diff = joinedRanks
                    .map(t -> Math.abs(t._2._1 - t._2._2))
                    .reduce(Double::sum);

            double avgError = diff / totalNodes;
            convergenceLog.add(iter + "," + avgError);

            ranks = newRanks;

            if (avgError < tolerance) {
                System.out.println("Converged at iteration " + iter);
                break;
            }
        }

        // Save final ranks
        ranks.map(t -> t._1 + "," + t._2).saveAsTextFile(outputRanks);

        // Save convergence log
        sc.parallelize(convergenceLog).saveAsTextFile(outputConvergence);

        long endTime = System.currentTimeMillis();
        long durationMs = endTime - startTime;
        System.out.println("Execution time (ms): " + durationMs);

        sc.stop();
    }
}
