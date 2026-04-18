package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/centroids")
@CrossOrigin(origins = "*")
public class CentroidsController {

    private final HdfsService hdfs;

    public CentroidsController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping
    public List<Map<String, Object>> getCentroids() throws Exception {

        List<String> lines = hdfs.readAll("/pagerank/output/centroids");
        List<Map<String, Object>> out = new ArrayList<>();

        int clusterId = 0;

        for (String line : lines) {

            line = line.replace("[", "").replace("]", "").trim();
            String[] p = line.split(",");

            if (p.length != 3) continue;   // your format has 3 values

            Map<String, Object> c = new HashMap<>();
            c.put("cluster", clusterId);
            c.put("x", Double.parseDouble(p[0].trim()));
            c.put("y", Double.parseDouble(p[1].trim()));
            c.put("z", Double.parseDouble(p[2].trim()));

            out.add(c);
            clusterId++;
        }

        return out;
    }

    @GetMapping("/raw")
    public List<String> raw() throws Exception {
        return hdfs.readAll("/pagerank/output/centroids");
    }
}
