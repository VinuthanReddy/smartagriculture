package com.agriculture.service;

import com.agriculture.model.Inventory;
import com.agriculture.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    public Inventory addItem(Inventory item) {
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());
        item.setRemainingQuantity(item.getQuantity());
        item.setUsedQuantity(0);
        item.setTotalPurchaseCost(item.getQuantity() * item.getPurchasePricePerUnit());
        item.setStatus(computeStatus(item));
        return inventoryRepository.save(item);
    }

    public List<Inventory> getAll() { return inventoryRepository.findAll(); }

    public Optional<Inventory> getById(String id) { return inventoryRepository.findById(id); }

    public List<Inventory> getByFarmer(String farmerId) { return inventoryRepository.findByFarmerId(farmerId); }

    public List<Inventory> getLowStockByFarmer(String farmerId) {
        return inventoryRepository.findByFarmerIdAndLowStockAlertTrue(farmerId);
    }

    public List<Inventory> getByCategory(String category) { return inventoryRepository.findByCategory(category); }

    public Inventory recordUsage(String id, Inventory.UsageRecord usage) {
        return inventoryRepository.findById(id).map(item -> {
            double newUsed = item.getUsedQuantity() + usage.getQuantityUsed();
            double newRemaining = item.getQuantity() - newUsed;
            item.setUsedQuantity(newUsed);
            item.setRemainingQuantity(Math.max(newRemaining, 0));
            item.setLowStockAlert(newRemaining <= item.getLowStockThreshold());
            item.setStatus(computeStatus(item));
            if (item.getUsageHistory() == null) item.setUsageHistory(new java.util.ArrayList<>());
            usage.setUsedOn(LocalDate.now());
            item.getUsageHistory().add(usage);
            item.setUpdatedAt(LocalDateTime.now());
            return inventoryRepository.save(item);
        }).orElseThrow(() -> new RuntimeException("Item not found"));
    }

    public Inventory updateItem(String id, Inventory updated) {
        return inventoryRepository.findById(id).map(item -> {
            item.setItemName(updated.getItemName());
            item.setCategory(updated.getCategory());
            item.setBrand(updated.getBrand());
            item.setQuantity(updated.getQuantity());
            item.setUnit(updated.getUnit());
            item.setPurchasePricePerUnit(updated.getPurchasePricePerUnit());
            item.setTotalPurchaseCost(updated.getQuantity() * updated.getPurchasePricePerUnit());
            item.setLowStockThreshold(updated.getLowStockThreshold());
            item.setSupplier(updated.getSupplier());
            item.setInvoiceNumber(updated.getInvoiceNumber());
            item.setStorageLocation(updated.getStorageLocation());
            item.setExpiryDate(updated.getExpiryDate());
            item.setPurchaseDate(updated.getPurchaseDate());
            item.setStatus(computeStatus(item));
            item.setUpdatedAt(LocalDateTime.now());
            return inventoryRepository.save(item);
        }).orElseThrow(() -> new RuntimeException("Item not found"));
    }

    private String computeStatus(Inventory item) {
        if (item.getRemainingQuantity() <= 0) return "OUT_OF_STOCK";
        if (item.getExpiryDate() != null && item.getExpiryDate().isBefore(LocalDate.now())) return "EXPIRED";
        if (item.isLowStockAlert()) return "LOW_STOCK";
        return "AVAILABLE";
    }

    public void deleteItem(String id) { inventoryRepository.deleteById(id); }
}
