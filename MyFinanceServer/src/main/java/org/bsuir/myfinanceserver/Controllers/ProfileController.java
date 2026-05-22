package org.bsuir.myfinanceserver.Controllers;

import org.bsuir.myfinanceserver.DTO.ChangePasswordRequest;
import org.bsuir.myfinanceserver.DTO.ProfileDTO;
import org.bsuir.myfinanceserver.DTO.UpdateProfileRequest;
import org.bsuir.myfinanceserver.Services.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:5173")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @GetMapping
    public ResponseEntity<ProfileDTO> getProfile() {
        ProfileDTO profile = profileService.getProfile();
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public ResponseEntity<ProfileDTO> updateProfile(@RequestBody UpdateProfileRequest request) {
        ProfileDTO profile = profileService.updateProfile(request);
        return ResponseEntity.ok(profile);
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@RequestBody ChangePasswordRequest request) {
        profileService.changePassword(request);
        return ResponseEntity.ok("Пароль успешно изменен");
    }
}

