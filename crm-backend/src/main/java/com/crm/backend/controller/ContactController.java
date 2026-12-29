
package com.crm.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crm.backend.entity.Contact;
import com.crm.backend.service.ContactService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = "http://localhost:4200")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    public record ContactRequest(
        @NotNull Long companyId,
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @Size(max = 100) String designation,
        @NotBlank @Email @Size(max = 150) String email,
        @Pattern(
            regexp = "^(?:[0-9]{10})?$",
            message = "Phone number must contain exactly 10 digits."
        ) String phone
    ) {
        public Contact toEntity() {
            Contact contact = new Contact();
            contact.setFirstName(firstName);
            contact.setLastName(lastName);
            contact.setDesignation(designation);
            contact.setEmail(email);
            contact.setPhone(phone);
            return contact;
        }
    }

    @GetMapping
    public List<Contact> getAllContacts() {
        return contactService.getAllContacts();
    }

    @GetMapping("/{id}")
    public Contact getContactById(@PathVariable Long id) {
        return contactService.getContactById(id);
    }

    @GetMapping("/by-company/{companyId}")
    public List<Contact> getContactsByCompany(
            @PathVariable Long companyId) {

        return contactService.getContactsByCompany(companyId);
    }

    @PostMapping
    public ResponseEntity<Contact> createContact(
            @Valid @RequestBody ContactRequest request) {

        Contact saved = contactService.createContact(
            request.companyId(), request.toEntity()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public Contact updateContact(
            @PathVariable Long id,
            @Valid @RequestBody ContactRequest request) {

        return contactService.updateContact(
            id, request.companyId(), request.toEntity()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContact(@PathVariable Long id) {

        contactService.deleteContact(id);
        return ResponseEntity.noContent().build();
    }
}
