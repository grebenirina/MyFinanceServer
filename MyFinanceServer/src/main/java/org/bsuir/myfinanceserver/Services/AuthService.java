package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.JwtRequest;
import org.bsuir.myfinanceserver.DTO.JwtResponse;
import org.bsuir.myfinanceserver.DTO.RegistrationRequest;
import org.bsuir.myfinanceserver.Entities.Role;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Entities.UserInfo;
import org.bsuir.myfinanceserver.Repository.RoleRepository;
import org.bsuir.myfinanceserver.Repository.UserRepository;
import org.bsuir.myfinanceserver.Utils.JwtTokenUtil;
import org.bsuir.myfinanceserver.Utils.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public JwtResponse login(JwtRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getLogin(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Invalid login or password", e);
        }

        User user = userRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new BadCredentialsException("User not found"));

        UserDetails userDetails = UserDetailsImpl.build(user);

        String token = jwtTokenUtil.generateToken(userDetails);
        Integer roleId = user.getRole() != null ? user.getRole().getId() : null;
        return new JwtResponse(token, roleId);
    }

    public JwtResponse register(RegistrationRequest request) {
        if (userRepository.existsByLogin(request.getLogin())) {
            throw new RuntimeException("User with this login already exists");
        }

        Role userRole = roleRepository.findById(2)
                .orElseThrow(() -> new RuntimeException("Role USER not found"));

        UserInfo userInfo = UserInfo.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .build();

        User user = User.builder()
                .login(request.getLogin())
                .password(passwordEncoder.encode(request.getPassword()))
                .head(false)
                .userInfo(userInfo)
                .role(userRole)
                .build();

        userRepository.save(user);

        UserDetails userDetails = UserDetailsImpl.build(user);
        String token = jwtTokenUtil.generateToken(userDetails);
        Integer roleId = user.getRole() != null ? user.getRole().getId() : null;
        return new JwtResponse(token, roleId);
    }
}

