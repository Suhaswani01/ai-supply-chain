package com.supplychain.service;

import com.supplychain.entity.Part;
import com.supplychain.entity.PurchaseOrder;
import com.supplychain.entity.Supplier;
import com.supplychain.exception.AiServiceException;
import com.supplychain.repository.PartRepository;
import com.supplychain.repository.PurchaseOrderRepository;
import com.supplychain.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AiService {

    @Value("${groq.api.key}")
    private String apiKey;

    @Value("${groq.api.url}")
    private String apiUrl;

    @Value("${groq.model}")
    private String model;

    private final PartRepository partRepository;
    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final RestTemplate restTemplate;

    public String getInsights() {
        List<Part> parts = partRepository.findAll();
        List<Supplier> suppliers = supplierRepository.findAll();
        List<PurchaseOrder> orders = purchaseOrderRepository.findAll();

        long lowStock = parts.stream()
                .filter(p -> p.getStockStatus() == Part.StockStatus.LOW_STOCK)
                .count();
        long outOfStock = parts.stream()
                .filter(p -> p.getStockStatus() == Part.StockStatus.OUT_OF_STOCK)
                .count();
        long pendingPOs = orders.stream()
                .filter(o -> o.getStatus() == PurchaseOrder.POStatus.PENDING)
                .count();
        long approvedPOs = orders.stream()
                .filter(o -> o.getStatus() == PurchaseOrder.POStatus.APPROVED)
                .count();

        String prompt = String.format("""
            You are an AI supply chain analyst. Analyze this inventory data and respond ONLY with a valid JSON object. No explanation, no markdown, no text outside JSON.

            INVENTORY SUMMARY:
            - Total Parts: %d
            - Low Stock Parts: %d
            - Out of Stock Parts: %d
            - Total Suppliers: %d
            - Pending Purchase Orders: %d
            - Approved Purchase Orders: %d

            PARTS DETAIL:
            %s

            Return this exact JSON structure:
            {
              "healthScore": <number 0-100>,
              "healthLabel": "<Excellent|Good|Fair|Critical>",
              "totalParts": <number>,
              "lowStock": <number>,
              "outOfStock": <number>,
              "criticalIssues": [
                {"title": "<issue title>", "description": "<one line description>"}
              ],
              "recommendations": [
                {"title": "<action title>", "description": "<one line description>"}
              ],
              "summary": "<2 line summary of overall inventory health>"
            }
            """,
                parts.size(), lowStock, outOfStock,
                suppliers.size(), pendingPOs, approvedPOs,
                buildPartsDetail(parts));

        return callGroq(prompt);
    }

    public String getRiskScore() {
        List<Part> parts = partRepository.findAll();
        List<Supplier> suppliers = supplierRepository.findAll();
        List<PurchaseOrder> orders = purchaseOrderRepository.findAll();

        String prompt = String.format("""
            You are a supply chain risk analyst. Analyze this data and respond ONLY with a valid JSON object. No explanation, no markdown, no text outside JSON.

            SUPPLIERS:
            %s

            PARTS WITH STOCK STATUS:
            %s

            PURCHASE ORDER STATUS:
            - Pending: %d
            - Approved: %d
            - Rejected: %d

            Return this exact JSON structure:
            {
              "overallScore": <number 0-10, one decimal>,
              "overallLevel": "<LOW|MEDIUM|HIGH>",
              "suppliers": [
                {"name": "<supplier name>", "score": <0-10>, "rating": <supplier rating>, "level": "<LOW|MEDIUM|HIGH>", "reason": "<one line reason>"}
              ],
              "riskFactors": [
                {"rank": 1, "title": "<risk title>", "description": "<one line description>", "severity": "<LOW|MEDIUM|HIGH>"}
              ],
              "recommendations": [
                {"title": "<action title>", "description": "<one line description>"}
              ]
            }
            """,
                buildSuppliersDetail(suppliers),
                buildPartsDetail(parts),
                orders.stream().filter(o -> o.getStatus() == PurchaseOrder.POStatus.PENDING).count(),
                orders.stream().filter(o -> o.getStatus() == PurchaseOrder.POStatus.APPROVED).count(),
                orders.stream().filter(o -> o.getStatus() == PurchaseOrder.POStatus.REJECTED).count());

        return callGroq(prompt);
    }

    public String getForecast() {
        List<Part> parts = partRepository.findAll();
        List<PurchaseOrder> orders = purchaseOrderRepository.findAllByOrderByCreatedAtDesc();
        List<PurchaseOrder> recentOrders = orders.stream().limit(10).toList();

        String prompt = String.format("""
            You are a supply chain forecasting expert. Analyze current inventory and respond ONLY with a valid JSON object. No explanation, no markdown, no text outside JSON.

            CURRENT INVENTORY:
            %s

            RECENT PURCHASE ORDERS (last %d orders):
            %s

            Return this exact JSON structure:
            {
              "forecastPeriod": "7 days",
              "criticalParts": [
                {"name": "<part name>", "currentStock": <number>, "daysUntilStockout": <number>, "urgency": "<CRITICAL|HIGH|MEDIUM>"}
              ],
              "reorderSuggestions": [
                {"partName": "<part name>", "suggestedQuantity": <number>, "reason": "<one line reason>"}
              ],
              "dailyRisk": [
                {"day": 1, "label": "Day 1", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 2, "label": "Day 2", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 3, "label": "Day 3", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 4, "label": "Day 4", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 5, "label": "Day 5", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 6, "label": "Day 6", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"},
                {"day": 7, "label": "Day 7", "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>", "note": "<one line>"}
              ],
              "priorityActions": [
                {"priority": 1, "action": "<action description>", "deadline": "<e.g. Today|Day 1-2|This week>"}
              ]
            }
            """,
                buildPartsDetail(parts),
                recentOrders.size(),
                buildOrdersDetail(recentOrders));

        return callGroq(prompt);
    }

    @SuppressWarnings("unchecked")
    private String callGroq(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new AiServiceException("AI service is not configured. Set the GROQ_API_KEY environment variable.");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey.trim());

        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> body = new HashMap<>();
        body.put("model", model);
        body.put("messages", List.of(message));
        body.put("max_tokens", 1500);
        body.put("temperature", 0.2);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(apiUrl, HttpMethod.POST, request, Map.class);
            Map<String, Object> responseBody = response.getBody();
            if (responseBody == null) {
                throw new AiServiceException("Empty response from AI provider");
            }

            List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
            if (choices == null || choices.isEmpty()) {
                throw new AiServiceException("No analysis choices returned from AI provider");
            }

            Map<String, Object> firstMessage = (Map<String, Object>) choices.get(0).get("message");
            if (firstMessage == null || firstMessage.get("content") == null) {
                throw new AiServiceException("AI provider returned an empty message");
            }

            return firstMessage.get("content").toString();
        } catch (RestClientException ex) {
            throw new AiServiceException("Failed to reach AI provider. Please try again later.", ex);
        }
    }

    private String buildPartsDetail(List<Part> parts) {
        if (parts.isEmpty()) {
            return "No parts available.\n";
        }
        StringBuilder sb = new StringBuilder();
        for (Part p : parts) {
            BigDecimal price = p.getUnitPrice() != null ? p.getUnitPrice() : BigDecimal.ZERO;
            String status = p.getStockStatus() != null ? p.getStockStatus().name() : "UNKNOWN";
            sb.append(String.format("- %s (Code: %s) | Stock: %d | Status: %s | Price: %.2f%n",
                    p.getName(), p.getPartCode(), p.getQuantity(), status, price));
        }
        return sb.toString();
    }

    private String buildSuppliersDetail(List<Supplier> suppliers) {
        if (suppliers.isEmpty()) {
            return "No suppliers available.\n";
        }
        StringBuilder sb = new StringBuilder();
        for (Supplier s : suppliers) {
            String status = s.getStatus() != null ? s.getStatus().name() : "UNKNOWN";
            double rating = s.getRating() != null ? s.getRating() : 0.0;
            sb.append(String.format("- %s | Status: %s | Rating: %.1f%n", s.getName(), status, rating));
        }
        return sb.toString();
    }

    private String buildOrdersDetail(List<PurchaseOrder> orders) {
        if (orders.isEmpty()) {
            return "No purchase orders available.\n";
        }
        StringBuilder sb = new StringBuilder();
        for (PurchaseOrder o : orders) {
            String status = o.getStatus() != null ? o.getStatus().name() : "UNKNOWN";
            String partName = o.getPart() != null ? o.getPart().getName() : "N/A";
            sb.append(String.format("- PO: %s | Part: %s | Qty: %d | Status: %s%n",
                    o.getPoNumber(), partName, o.getQuantity(), status));
        }
        return sb.toString();
    }
}
