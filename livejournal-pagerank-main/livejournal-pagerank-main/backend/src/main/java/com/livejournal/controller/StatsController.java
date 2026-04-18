package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
public class StatsController {

    private final HdfsService hdfs;

    public StatsController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/stats")
    public Map<String, String> getStats() throws Exception {

        List<String> stats = hdfs.readAll("/pagerank/output/stats");

        Map<String, String> map = new HashMap<>();

        for (String s : stats) {
            if (!s.contains("=")) continue;
            String[] p = s.split("=");
            if (p.length == 2) map.put(p[0], p[1]);
        }
        return map;
    }
}
