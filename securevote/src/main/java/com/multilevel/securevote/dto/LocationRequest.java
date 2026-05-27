package com.multilevel.securevote.dto;

import com.multilevel.securevote.Enum.LocationType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LocationRequest {
    private String name;
    private LocationType type;
    private Integer parent;
}
