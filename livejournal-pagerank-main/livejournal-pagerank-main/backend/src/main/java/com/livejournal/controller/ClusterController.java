package com.livejournal.controller;

import com.livejournal.service.HdfsService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/clusters")
@CrossOrigin(origins = "*")
public class ClusterController {

    private final HdfsService hdfs;

    public ClusterController(HdfsService hdfs) {
        this.hdfs = hdfs;
    }

    @GetMapping
    public Map<String, Object> getClusters() throws Exception {

        List<String> lines = hdfs.readSample("/pagerank/output/clusters", 30000);

        List<Map<String, Object>> sample = new ArrayList<>();
        Map<Integer, Integer> distribution = new HashMap<>();

        for (String line : lines) {
            String[] p = line.split(",");
            if (p.length < 5) continue;

            int node = Integer.parseInt(p[0]);
            double rank = Double.parseDouble(p[1]);
            int indeg = Integer.parseInt(p[2]);
            int outdeg = Integer.parseInt(p[3]);
            int cluster = Integer.parseInt(p[4]);

            Map<String, Object> row = new HashMap<>();
            row.put("node", node);
            row.put("rank", rank);
            row.put("inDegree", indeg);
            row.put("outDegree", outdeg);
            row.put("cluster", cluster);

            sample.add(row);
            distribution.put(cluster, distribution.getOrDefault(cluster, 0) + 1);
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("sample", sample);
        resp.put("distribution", distribution);

        return resp;
    }
}
