package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
public class ConvergenceController {

    private final HdfsService hdfs;

    public ConvergenceController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/convergence")
    public List<Map<String, String>> getConvergence() throws Exception {

        List<String> lines = hdfs.readAll("/pagerank/output/convergence");

        List<Map<String, String>> out = new ArrayList<>();

        for (String line : lines) {
            String[] p = line.split(",");
            if (p.length >= 2) {
                Map<String, String> m = new HashMap<>();
                m.put("iteration", p[0]);
                m.put("error", p[1]);
                out.add(m);
            }
        }
        return out;
    }
}
