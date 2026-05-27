package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.VoteRequest;
import com.multilevel.securevote.model.Vote;
import com.multilevel.securevote.service.VoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/voting")
public class VoteController {
     @Autowired
     private VoteService voteService;

     @PostMapping("/castVote")
     public Vote castVote(@RequestBody VoteRequest dto){
         return voteService.castVote(dto);
     }
}
