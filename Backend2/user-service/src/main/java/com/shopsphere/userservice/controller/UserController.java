package com.shopsphere.userservice.controller;

import com.shopsphere.userservice.dto.Dtos.ChangePasswordRequest;
import com.shopsphere.userservice.dto.Dtos.CreateUserRequest;
import com.shopsphere.userservice.dto.Dtos.StatusRequest;
import com.shopsphere.userservice.dto.Dtos.UpdateProfileRequest;
import com.shopsphere.userservice.dto.Dtos.UserResponse;
import com.shopsphere.userservice.models.Role;
import com.shopsphere.userservice.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** No authentication: the user id comes from the URL. */
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    // POST /users/admins   body: same as register. Creates an ADMIN.
    @PostMapping("/admins")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createAdmin(@Valid @RequestBody CreateUserRequest request) {
        return service.createAdmin(request);
    }

    // GET /users           all users
    // GET /users?role=ADMIN   only one role
    @GetMapping
    public List<UserResponse> list(@RequestParam(required = false) Role role) {
        return service.list(role);
    }

    // GET /users/5
    @GetMapping("/{id}")
    public UserResponse get(@PathVariable Long id) {
        return service.myProfile(id);
    }

    // PUT /users/5   body: {"name":"Asha K","phone":"9876543210"}
    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateProfileRequest request) {
        return service.updateMyProfile(id, request);
    }

    // PUT /users/5/password   body: {"currentPassword":"...","newPassword":"..."}
    @PutMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@PathVariable Long id, @Valid @RequestBody ChangePasswordRequest request) {
        service.changePassword(id, request);
    }

    // PUT /users/5/status   body: {"active":false}
    @PutMapping("/{id}/status")
    public UserResponse setStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return service.setActive(id, request.active());
    }
}