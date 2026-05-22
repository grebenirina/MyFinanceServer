package org.bsuir.myfinanceserver.Controllers;

import org.bsuir.myfinanceserver.DTO.CreateFamilyRequest;
import org.bsuir.myfinanceserver.DTO.FamilyDTO;
import org.bsuir.myfinanceserver.DTO.FamilyInfoDTO;
import org.bsuir.myfinanceserver.DTO.InviteUserRequest;
import org.bsuir.myfinanceserver.Services.FamilyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/family")
@CrossOrigin(origins = "http://localhost:5173")
public class FamilyController {

    @Autowired
    private FamilyService familyService;

    @PostMapping("/create")
    public ResponseEntity<FamilyDTO> createFamily(@RequestBody CreateFamilyRequest request) {
        FamilyDTO family = familyService.createFamily(request);
        return ResponseEntity.ok(family);
    }

    @PostMapping("/invite")
    public ResponseEntity<String> inviteUser(@RequestBody InviteUserRequest request) {
        familyService.inviteUser(request.getLogin());
        return ResponseEntity.ok("User invited successfully");
    }

    @GetMapping("/current")
    public ResponseEntity<FamilyDTO> getCurrentFamily() {
        FamilyDTO family = familyService.getCurrentUserFamily();
        if (family == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(family);
    }

    @GetMapping("/info")
    public ResponseEntity<FamilyInfoDTO> getFamilyInfo() {
        FamilyInfoDTO familyInfo = familyService.getFamilyInfo();
        if (familyInfo == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(familyInfo);
    }

    @DeleteMapping("/member/{userId}")
    public ResponseEntity<Void> removeUserFromFamily(@PathVariable Integer userId) {
        familyService.removeUserFromFamily(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteFamily() {
        familyService.deleteFamily();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/leave")
    public ResponseEntity<Void> leaveFamily() {
        familyService.leaveFamily();
        return ResponseEntity.noContent().build();
    }
}


