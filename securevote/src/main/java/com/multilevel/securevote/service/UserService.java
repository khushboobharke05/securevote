package com.multilevel.securevote.service;

import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Candidate;
import com.multilevel.securevote.model.User;
import com.multilevel.securevote.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public List<User> getUsers(){
        return userRepository.findAll();
    }

    public User getUserById(Integer id){
        return userRepository.findById(id)
                .orElseThrow(()-> new ResourceNotFoundException("User Not Found"));
    }
}
