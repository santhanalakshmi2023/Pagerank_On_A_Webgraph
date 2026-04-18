package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
public class SearchController {

    private final HdfsService hdfs;

    public SearchController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/search/{id}")
    public Map<String, Object> searchNode(@PathVariable String id) throws Exception {

        Map<String, Object> out = new HashMap<>();
        out.put("node", id);

        // --- 1. PageRank ---
        for (String line : hdfs.readSample("/pagerank/output/ranks", 500000)) {
            String[] p = line.split(",");
            if (p[0].equals(id)) {
                out.put("rank", p[1]);
                break;
            }
        }

        // --- 2. Degrees ---
        for (String line : hdfs.readSample("/pagerank/output/degrees", 500000)) {
            String[] p = line.split(",");
            if (p[0].equals(id)) {
                out.put("indegree", p[1]);
                out.put("outdegree", p[2]);
                break;
            }
        }

        // --- 3. Cluster ---
        for (String line : hdfs.readSample("/pagerank/output/clusters", 500000)) {
            String[] p = line.split(",");
            if (p[0].equals(id)) {
                out.put("cluster", p[4]);
                break;
            }
        }

        // --- 4. Influence level ---
        double rankValue = Double.parseDouble(out.getOrDefault("rank", "0").toString());

        if (rankValue > 1e-5) {
            out.put("influence", "High");
        } else if (rankValue > 1e-7) {
            out.put("influence", "Medium");
        } else {
            out.put("influence", "Low");
        }

        return out;
    }
}
