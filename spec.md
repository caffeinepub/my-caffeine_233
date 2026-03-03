# 服装库存管理系统

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full clothing inventory management system with Chinese language UI
- Dashboard page with key stats: total products, low stock alerts, total inventory value
- Product management: add, edit, delete clothing items with fields: name, SKU, category, brand, color, size, purchase price, selling price, stock quantity, description, status (active/inactive)
- Inventory tracking: stock in/out records with movement history and timestamps
- Stock alerts: highlight items below minimum stock threshold (default 5)
- Search and filter: by name, category, brand, size, color
- Reports page: inventory value report grouped by category
- Navigation sidebar with links to all sections
- 15-20 pre-populated sample clothing items across categories

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan

### Backend (Motoko)
- `Product` type: id, name, sku, category, brand, color, size, purchasePrice, sellingPrice, stock, minStock, description, status, createdAt
- `StockMovement` type: id, productId, productName, type (in/out), quantity, note, timestamp
- Stable storage: HashMap for products, Array for stock movements
- Queries: getAllProducts, getProduct, searchProducts (with filters by category, brand, size, color, name keyword)
- Updates: addProduct, updateProduct, deleteProduct
- Stock operations: stockIn(productId, qty, note), stockOut(productId, qty, note)
- Dashboard stats: getTotalProducts, getLowStockProducts, getTotalInventoryValue
- Reports: getInventoryReport (by category with totals)
- Seed data: 15-20 sample items pre-populated

### Frontend (React + TypeScript)
- Left sidebar navigation: Dashboard, 商品列表, 添加商品, 库存记录, 入库, 出库, 报表
- Dashboard page: stat cards (total products, low stock count, total value), low stock alert table
- Products page: searchable/filterable table with edit/delete actions, pagination
- Add/Edit product form: all fields with validation
- Inventory history page: movement log table with type badges (in/out)
- Stock In form: select product, quantity, note
- Stock Out form: select product, quantity, note (validates against available stock)
- Reports page: table by category showing product count, total stock, total value
- All text in Chinese
