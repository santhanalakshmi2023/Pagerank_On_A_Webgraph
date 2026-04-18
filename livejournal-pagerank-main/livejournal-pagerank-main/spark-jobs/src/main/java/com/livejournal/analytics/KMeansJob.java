package com.livejournal.analytics;

import org.apache.spark.SparkConf;
import org.apache.spark.api.java.*;
import org.apache.spark.api.java.function.Function;
import org.apache.spark.mllib.clustering.KMeans;
import org.apache.spark.mllib.clustering.KMeansModel;
import org.apache.spark.mllib.linalg.Vector;
import org.apache.spark.mllib.linalg.Vectors;
import scala.Tuple2;

import java.util.*;

public class KMeansJob {

    public static void main(String[] args) {

        if (args.length < 5) {
            System.err.println("Usage: KMeansJob <rankInput> <degreeInput> <outputClusters> <outputCentroids> <k>");
            System.exit(1);
        }

        String rankInput = args[0];
        String degreeInput = args[1];
        String outputClusters = args[2];
        String outputCentroids = args[3];
        int k = Integer.parseInt(args[4]);

        SparkConf conf = new SparkConf().setAppName("LiveJournal KMeans Clustering");
        JavaSparkContext sc = new JavaSparkContext(conf);

        long startTime = System.currentTimeMillis();

        // Load pageranks
        JavaPairRDD<String, Double> ranks = sc
                .textFile(rankInput)
                .filter(line -> line.contains(","))
                .mapToPair(line -> {
                    String[] p = line.split(",");
                    return new Tuple2<>(p[0], Double.parseDouble(p[1]));
                });

        // Load degrees: nodeId,inDegree,outDegree
        JavaPairRDD<String, Tuple2<Integer, Integer>> degrees = sc
                .textFile(degreeInput)
                .filter(line -> line.contains(","))
                .mapToPair(line -> {
                    String[] p = line.split(",");
                    int inD = Integer.parseInt(p[1]);
                    int outD = Integer.parseInt(p[2]);
                    return new Tuple2<>(p[0], new Tuple2<>(inD, outD));
                });

        // Join pagerank + degrees
        JavaPairRDD<String, Tuple2<Double, Tuple2<Integer, Integer>>> features =
                ranks.join(degrees).cache();

        // Build MLlib vectors
        JavaRDD<Vector> vectors = features.map(t -> {
            double rank = t._2._1;
            int inD = t._2._2._1;
            int outD = t._2._2._2;

            return Vectors.dense(new double[]{
                    rank,
                    (double) inD,
                    (double) outD
            });
        }).cache();

        // Run K-Means
        int iterations = 20;
        KMeansModel model = KMeans.train(vectors.rdd(), k, iterations);

        // Predict cluster for each node with original features
        JavaRDD<String> clustered = features.map(t -> {

            String node = t._1;
            double rank = t._2._1;
            int inD = t._2._2._1;
            int outD = t._2._2._2;

            Vector v = Vectors.dense(new double[]{ rank, inD, outD });
            int clusterId = model.predict(v);

            return node + "," + rank + "," + inD + "," + outD + "," + clusterId;
        });

        // Save clustered nodes
        clustered.saveAsTextFile(outputClusters);

        // Save centroids
        List<String> centroidStrings = new ArrayList<>();
        for (Vector c : model.clusterCenters()) {
            centroidStrings.add(c.toString());
        }

        sc.parallelize(centroidStrings).saveAsTextFile(outputCentroids);

        sc.stop();

        long endTime = System.currentTimeMillis();
        System.out.println("KMeansJob FINISHED. Time(ms)=" + (endTime - startTime));
    }
}
