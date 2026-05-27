package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.LocationRequest;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Location;
import com.multilevel.securevote.repository.LocationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocationService {

    @Autowired
    LocationRepository locationRepository;

    public Location createLocation(LocationRequest dto){
        Location location = new Location();
        location.setName(dto.getName());
        location.setType(dto.getType());
        if(dto.getParent() != null){
            Location parent = locationRepository.findById(dto.getParent())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent Id Not Found"));

            location.setParent(parent);
        }
        return locationRepository.save(location);
    }

    public List<Location> getAllConstituencies(){
        return locationRepository.findAllConstituencies();
    }

    public List<Location> getLocationsByParentId(Integer parentId){
        return locationRepository.findByParentId(parentId);
    }
}
