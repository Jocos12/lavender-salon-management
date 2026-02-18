package com.lavender.config;

import com.lavender.entity.SalonService;
import com.lavender.entity.User;
import com.lavender.repository.ServiceRepository;
import com.lavender.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, ServiceRepository serviceRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            createDemoUsers();
        }
        if (serviceRepository.count() == 0) {
            createDemoServices();
        }
    }

    private void createDemoUsers() {
        String defaultPassword = passwordEncoder.encode("password123");

        User admin = new User();
        admin.setEmail("admin@gmail.com");
        admin.setPassword(defaultPassword);
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setPhone("+250 788 000 001");
        admin.setRole(User.Role.ADMIN);
        admin.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(admin);

        User manager = new User();
        manager.setEmail("manager@gmail.com");
        manager.setPassword(defaultPassword);
        manager.setFirstName("Manager");
        manager.setLastName("User");
        manager.setPhone("+250 788 000 005");
        manager.setRole(User.Role.MANAGER);
        manager.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(manager);

        User cashier = new User();
        cashier.setEmail("cashier@gmail.com");
        cashier.setPassword(defaultPassword);
        cashier.setFirstName("John");
        cashier.setLastName("Cashier");
        cashier.setPhone("+250 788 000 002");
        cashier.setRole(User.Role.CASHIER);
        cashier.setStatus(User.UserStatus.ACTIVE);
        cashier.setShift(User.Shift.MORNING);
        userRepository.save(cashier);

        User stylist = new User();
        stylist.setEmail("stylist@gmail.com");
        stylist.setPassword(defaultPassword);
        stylist.setFirstName("Emma");
        stylist.setLastName("Wilson");
        stylist.setPhone("+250 788 000 003");
        stylist.setRole(User.Role.STYLIST);
        stylist.setStatus(User.UserStatus.ACTIVE);
        stylist.setPhoto("/pictures/Emma.jpg");
        stylist.setRating(4.9);
        stylist.setTotalClients(156);
        stylist.setCommissionRate(15.0);
        stylist.setSpecialties(Set.of("Hair Styling", "Hair Coloring", "Bridal"));
        userRepository.save(stylist);

        User customer = new User();
        customer.setEmail("customer@gmail.com");
        customer.setPassword(defaultPassword);
        customer.setFirstName("Jane");
        customer.setLastName("Customer");
        customer.setPhone("+250 788 000 004");
        customer.setRole(User.Role.CUSTOMER);
        customer.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(customer);
    }

    private void createDemoServices() {
        SalonService s1 = new SalonService();
        s1.setName("Haircut");
        s1.setDescription("Professional haircut");
        s1.setPrice(45.0);
        s1.setDuration(60);
        s1.setCategory("Hair");
        s1.setImage("/pictures/haircut.jpg");
        serviceRepository.save(s1);

        SalonService s2 = new SalonService();
        s2.setName("Hair Coloring");
        s2.setDescription("Full or partial coloring");
        s2.setPrice(120.0);
        s2.setDuration(120);
        s2.setCategory("Hair");
        s2.setImage("/pictures/gallery1.jpg");
        serviceRepository.save(s2);

        SalonService s3 = new SalonService();
        s3.setName("Braids");
        s3.setDescription("Braiding styles");
        s3.setPrice(80.0);
        s3.setDuration(90);
        s3.setCategory("Hair");
        s3.setImage("/pictures/braids.jpg");
        serviceRepository.save(s3);

        SalonService s4 = new SalonService();
        s4.setName("Makeup Application");
        s4.setDescription("Professional makeup");
        s4.setPrice(75.0);
        s4.setDuration(60);
        s4.setCategory("Makeup");
        s4.setImage("/pictures/makeup.jpeg");
        serviceRepository.save(s4);

        SalonService s5 = new SalonService();
        s5.setName("Nail Care - Manicure");
        s5.setDescription("Complete manicure");
        s5.setPrice(35.0);
        s5.setDuration(45);
        s5.setCategory("Nails");
        s5.setImage("/pictures/nails.jpeg");
        serviceRepository.save(s5);

        SalonService s6 = new SalonService();
        s6.setName("Spa Facial");
        s6.setDescription("Rejuvenating facial");
        s6.setPrice(90.0);
        s6.setDuration(75);
        s6.setCategory("Spa");
        s6.setImage("/pictures/spa_facial.jpg");
        serviceRepository.save(s6);
    }
}
