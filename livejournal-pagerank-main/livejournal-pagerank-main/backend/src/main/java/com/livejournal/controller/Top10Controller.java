package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
public class Top10Controller {

    private final HdfsService hdfs;

    public Top10Controller(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping("/api/top10")
    public List<Map<String, String>> getTop10() throws Exception {

        List<String> lines = hdfs.readSample("/pagerank/output/ranks", 10);

        List<Map<String, String>> list = new ArrayList<>();

        for (String line : lines) {
            String[] p = line.split(",");
            if (p.length >= 2) {
                Map<String, String> m = new HashMap<>();
                m.put("node", p[0]);
                m.put("rank", p[1]);
                list.add(m);
            }
        }
        return list;
    }
}
