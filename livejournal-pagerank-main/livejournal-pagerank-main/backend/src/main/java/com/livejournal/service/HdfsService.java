package com.livejournal.service;

import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.*;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;

@Service
public class HdfsService {

    private final FileSystem fs;

    public HdfsService() throws Exception {
        Configuration conf = new Configuration();
        conf.set("fs.defaultFS", "hdfs://localhost:9000");
        this.fs = FileSystem.get(conf);
    }

    // STREAM and limit line count
    public List<String> readSample(String path, int limit) throws Exception {

        Path hdfsPath = new Path(path);
        List<String> data = new ArrayList<>();

        RemoteIterator<LocatedFileStatus> files = fs.listFiles(hdfsPath, false);

        while (files.hasNext()) {

            LocatedFileStatus file = files.next();

            if (!file.getPath().getName().startsWith("part-")) continue;

            BufferedReader br = new BufferedReader(
                    new InputStreamReader(fs.open(file.getPath()))
            );

            String line;
            while ((line = br.readLine()) != null) {
                data.add(line);
                if (data.size() >= limit) {
                    br.close();
                    return data;   // return early
                }
            }
            br.close();
        }
        return data;
    }

    // For small files (stats, convergence)
    public List<String> readAll(String path) throws Exception {

        Path p = new Path(path);
        List<String> data = new ArrayList<>();

        RemoteIterator<LocatedFileStatus> files = fs.listFiles(p, false);

        while (files.hasNext()) {
            LocatedFileStatus file = files.next();

            if (!file.getPath().getName().startsWith("part-")) continue;

            BufferedReader br = new BufferedReader(
                    new InputStreamReader(fs.open(file.getPath()))
            );

            String line;
            while ((line = br.readLine()) != null) {
                data.add(line);
            }

            br.close();
        }
        return data;
    }
}
