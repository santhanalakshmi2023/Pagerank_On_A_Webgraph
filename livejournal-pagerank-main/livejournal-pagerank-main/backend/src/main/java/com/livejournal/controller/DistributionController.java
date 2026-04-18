package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
public class DistributionController {

    private final HdfsService hdfs;

    public DistributionController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/distribution")
    public Map<String, Integer> getDistribution() throws Exception {

        List<String> sample = hdfs.readSample("/pagerank/output/ranks", 50000);

        Map<String, Integer> histogram = new HashMap<>();

        for (String s : sample) {
            String[] p = s.split(",");
            if (p.length < 2) continue;

            double r = Double.parseDouble(p[1]);

            String bucket;
            if (r < 1e-6) bucket = "Low";
            else if (r < 5e-6) bucket = "Medium";
            else bucket = "High";

            histogram.put(bucket, histogram.getOrDefault(bucket, 0) + 1);
        }
        return histogram;
    }
}
