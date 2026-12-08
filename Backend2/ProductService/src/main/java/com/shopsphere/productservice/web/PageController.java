package com.shopsphere.productservice.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the HTML pages (Thymeleaf templates). It has no data of its own:
 * the pages load everything with JavaScript from the REST endpoints
 * (/categories, /subcategories, /products ...) of this same service.
 *
 * It is a @Controller (not @RestController), so the returned text is a template name.
 */
@Controller
public class PageController {

    // http://localhost:8082/  -> shop page
    @GetMapping({"/", "/shop"})
    public String shop() {
        return "shop";               // templates/shop.html
    }
    @GetMapping("/login")
    public String login() { return "login"; }                        // templates/login.html

    @GetMapping("/register")
    public String register() { return "register"; }                  // templates/register.html


    // http://localhost:8082/admin/categories
    @GetMapping("/admin/categories")
    public String adminCategories() {
        return "admin/categories";   // templates/admin/categories.html
    }

    // http://localhost:8082/admin/products
    @GetMapping("/admin/products")
    public String adminProducts() {
        return "admin/products";     // templates/admin/products.html
    }
}