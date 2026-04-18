package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
public class RankController {

    private final HdfsService hdfs;

    public RankController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/rank/{id}")
    public Map<String, String> getRank(@PathVariable String id) throws Exception {

        List<String> lines = hdfs.readSample("/pagerank/output/ranks", 100000);

        for (String line : lines) {
            String[] p = line.split(",");
            if (p.length >= 2 && p[0].equals(id)) {
                Map<String, String> map = new HashMap<>();
                map.put("node", p[0]);
                map.put("rank", p[1]);
                return map;
            }
        }
        return Collections.singletonMap("error", "Node not found (sampled)");
    }
}
