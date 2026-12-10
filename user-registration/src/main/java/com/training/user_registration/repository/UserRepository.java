package com.training.user_registration.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.training.user_registration.model.User;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    boolean existsByEmailIgnoreCase(String email);
    Optional<User> findByEmailIgnoreCase(String email);
    
    boolean existsByEmailIgnoreCaseAndIdNot(String email, String id);
    
}
