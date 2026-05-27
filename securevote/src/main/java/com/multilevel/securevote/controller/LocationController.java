package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.LocationRequest;
import com.multilevel.securevote.model.Location;
import com.multilevel.securevote.service.LocationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/location")
public class LocationController {
    @Autowired
    private LocationService locationService;

    @GetMapping
    public List<Location> getAllConstituencies(){
        return locationService.getAllConstituencies();
    }

    @GetMapping("/{id}")
    public List<Location> getConstituenciesByParentId(@PathVariable Integer id){
        return locationService.getLocationsByParentId(id);
    }
}
