import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  type Product = {
    id : Nat;
    name : Text;
    sku : Text;
    category : Text;
    brand : Text;
    color : Text;
    size : Text;
    purchasePrice : Float;
    sellingPrice : Float;
    stock : Nat;
    minStock : Nat;
    description : Text;
    status : Text;
    createdAt : Int;
  };

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  type StockMovement = {
    id : Nat;
    productId : Nat;
    productName : Text;
    movementType : Text;
    quantity : Nat;
    note : Text;
    timestamp : Int;
  };

  module StockMovement {
    public func compare(sm1 : StockMovement, sm2 : StockMovement) : Order.Order {
      Nat.compare(sm1.id, sm2.id);
    };
  };

  let productMap = Map.empty<Nat, Product>();
  let movementMap = Map.empty<Nat, StockMovement>();
  var nextProductId = 1;
  var nextMovementId = 1;

  public shared ({ caller }) func addProduct(
    name : Text,
    sku : Text,
    category : Text,
    brand : Text,
    color : Text,
    size : Text,
    purchasePrice : Float,
    sellingPrice : Float,
    stock : Nat,
    minStock : Nat,
    description : Text,
  ) : async Nat {
    let id = nextProductId;
    let product : Product = {
      id;
      name;
      sku;
      category;
      brand;
      color;
      size;
      purchasePrice;
      sellingPrice;
      stock;
      minStock;
      description;
      status = "active";
      createdAt = Time.now();
    };
    productMap.add(id, product);
    nextProductId += 1;
    id;
  };

  public shared ({ caller }) func updateProduct(
    id : Nat,
    name : Text,
    sku : Text,
    category : Text,
    brand : Text,
    color : Text,
    size : Text,
    purchasePrice : Float,
    sellingPrice : Float,
    stock : Nat,
    minStock : Nat,
    description : Text,
    status : Text,
  ) : async () {
    switch (productMap.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existing) {
        let updated : Product = {
          id;
          name;
          sku;
          category;
          brand;
          color;
          size;
          purchasePrice;
          sellingPrice;
          stock;
          minStock;
          description;
          status;
          createdAt = existing.createdAt;
        };
        productMap.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not productMap.containsKey(id)) { Runtime.trap("Product not found") };
    productMap.remove(id);
  };

  public query ({ caller }) func getProduct(id : Nat) : async ?Product {
    productMap.get(id);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    productMap.values().toArray().sort();
  };

  public query ({ caller }) func searchProducts(
    keyword : ?Text,
    category : ?Text,
    brand : ?Text,
    size : ?Text,
    color : ?Text,
    status : ?Text,
  ) : async [Product] {
    productMap.values().toArray().filter(
      func(product) {
        let matchesKeyword = switch (keyword) {
          case (null) { true };
          case (?k) {
            product.name.contains(#text k) or product.sku.contains(#text k);
          };
        };
        let matchesCategory = switch (category) {
          case (null) { true };
          case (?c) { product.category == c };
        };
        let matchesBrand = switch (brand) {
          case (null) { true };
          case (?b) { product.brand == b };
        };
        let matchesSize = switch (size) {
          case (null) { true };
          case (?s) { product.size == s };
        };
        let matchesColor = switch (color) {
          case (null) { true };
          case (?c) { product.color == c };
        };
        let matchesStatus = switch (status) {
          case (null) { true };
          case (?s) { product.status == s };
        };
        matchesKeyword and matchesCategory and matchesBrand and matchesSize and matchesColor and matchesStatus;
      }
    ).sort();
  };

  public shared ({ caller }) func stockIn(productId : Nat, quantity : Nat, note : Text) : async () {
    switch (productMap.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        let updated : Product = {
          id = product.id;
          name = product.name;
          sku = product.sku;
          category = product.category;
          brand = product.brand;
          color = product.color;
          size = product.size;
          purchasePrice = product.purchasePrice;
          sellingPrice = product.sellingPrice;
          stock = product.stock + quantity;
          minStock = product.minStock;
          description = product.description;
          status = product.status;
          createdAt = product.createdAt;
        };
        productMap.add(productId, updated);

        let movement : StockMovement = {
          id = nextMovementId;
          productId;
          productName = product.name;
          movementType = "in";
          quantity;
          note;
          timestamp = Time.now();
        };
        movementMap.add(nextMovementId, movement);
        nextMovementId += 1;
      };
    };
  };

  public shared ({ caller }) func stockOut(productId : Nat, quantity : Nat, note : Text) : async () {
    switch (productMap.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (product.stock < quantity) { Runtime.trap("Insufficient stock") };
        let updated : Product = {
          id = product.id;
          name = product.name;
          sku = product.sku;
          category = product.category;
          brand = product.brand;
          color = product.color;
          size = product.size;
          purchasePrice = product.purchasePrice;
          sellingPrice = product.sellingPrice;
          stock = product.stock - quantity;
          minStock = product.minStock;
          description = product.description;
          status = product.status;
          createdAt = product.createdAt;
        };
        productMap.add(productId, updated);

        let movement : StockMovement = {
          id = nextMovementId;
          productId;
          productName = product.name;
          movementType = "out";
          quantity;
          note;
          timestamp = Time.now();
        };
        movementMap.add(nextMovementId, movement);
        nextMovementId += 1;
      };
    };
  };

  public query ({ caller }) func getAllStockMovements() : async [StockMovement] {
    movementMap.values().toArray().sort();
  };

  public query ({ caller }) func getMovementsByProduct(productId : Nat) : async [StockMovement] {
    movementMap.values().toArray().filter(
      func(movement) { movement.productId == productId }
    ).sort();
  };

  public shared ({ caller }) func initializeSampleData() : async () {
    if (productMap.isEmpty()) {
      let products : [Product] = [
        {
          id = nextProductId;
          name = "潮流印花T恤";
          sku = "T1001";
          category = "T恤";
          brand = "太平鸟";
          color = "白色";
          size = "M";
          purchasePrice = 65.0;
          sellingPrice = 129.0;
          stock = 50;
          minStock = 10;
          description = "经典圆领棉质T恤，舒适透气。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 1;
          name = "高腰牛仔裤";
          sku = "P2001";
          category = "裤子";
          brand = "李宁";
          color = "蓝色";
          size = "L";
          purchasePrice = 110.0;
          sellingPrice = 229.0;
          stock = 30;
          minStock = 8;
          description = "修身版型，弹力面料，适合日常穿搭。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 2;
          name = "连帽卫衣";
          sku = "T1002";
          category = "T恤";
          brand = "森马";
          color = "黑色";
          size = "M";
          purchasePrice = 85.0;
          sellingPrice = 179.0;
          stock = 40;
          minStock = 12;
          description = "宽松舒适，适合春秋季节。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 3;
          name = "休闲运动外套";
          sku = "O3001";
          category = "外套";
          brand = "安踏";
          color = "灰色";
          size = "XL";
          purchasePrice = 150.0;
          sellingPrice = 329.0;
          stock = 18;
          minStock = 6;
          description = "轻质防风，适合户外运动。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 4;
          name = "修身连衣裙";
          sku = "D4001";
          category = "连衣裙";
          brand = "ONLY";
          color = "红色";
          size = "L";
          purchasePrice = 90.0;
          sellingPrice = 210.0;
          stock = 15;
          minStock = 5;
          description = "亲肤舒适，彰显女性优雅气质。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 5;
          name = "商务休闲裤";
          sku = "P2002";
          category = "裤子";
          brand = "七匹狼";
          color = "藏青色";
          size = "XXL";
          purchasePrice = 125.0;
          sellingPrice = 279.0;
          stock = 25;
          minStock = 10;
          description = "经典中腰设计，适合上班族。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 6;
          name = "吸汗透气运动鞋";
          sku = "S5001";
          category = "鞋子";
          brand = "李宁";
          color = "橙色";
          size = "S";
          purchasePrice = 180.0;
          sellingPrice = 399.0;
          stock = 12;
          minStock = 4;
          description = "减震缓冲，适合长跑运动。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 7;
          name = "米奇印花T恤";
          sku = "T1003";
          category = "T恤";
          brand = "李宁";
          color = "黄色";
          size = "XL";
          purchasePrice = 60.0;
          sellingPrice = 129.0;
          stock = 55;
          minStock = 15;
          description = "个性印花，简约时尚，休闲必备。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 8;
          name = "沙滩短裤";
          sku = "P2003";
          category = "裤子";
          brand = "太平鸟";
          color = "黑色";
          size = "M";
          purchasePrice = 75.0;
          sellingPrice = 169.0;
          stock = 22;
          minStock = 6;
          description = "轻盈透气，舒适凉爽，适合夏季穿着。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 9;
          name = "羊毛大衣";
          sku = "O3002";
          category = "外套";
          brand = "森马";
          color = "棕色";
          size = "M";
          purchasePrice = 185.0;
          sellingPrice = 360.0;
          stock = 10;
          minStock = 3;
          description = "奢华保暖，彰显尊贵气质。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 10;
          name = "防泼水休闲鞋";
          sku = "S5002";
          category = "鞋子";
          brand = "太平鸟";
          color = "蓝色";
          size = "XS";
          purchasePrice = 120.0;
          sellingPrice = 259.0;
          stock = 20;
          minStock = 7;
          description = "适合商务休闲场合，舒适大方。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 11;
          name = "拉链帽衫";
          sku = "T1004";
          category = "T恤";
          brand = "ONLY";
          color = "灰色";
          size = "S";
          purchasePrice = 80.0;
          sellingPrice = 159.0;
          stock = 28;
          minStock = 8;
          description = "轻便保暖，适合季节转换期。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 12;
          name = "个性牛仔外套";
          sku = "O3003";
          category = "外套";
          brand = "安踏";
          color = "蓝色";
          size = "XXL";
          purchasePrice = 135.7;
          sellingPrice = 239.9;
          stock = 5;
          minStock = 3;
          description = "百搭经典，彰显独特时尚品味。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 13;
          name = "宽松运动裤";
          sku = "P2004";
          category = "裤子";
          brand = "七匹狼";
          color = "棕色";
          size = "XXL";
          purchasePrice = 115.0;
          sellingPrice = 249.9;
          stock = 8;
          minStock = 4;
          description = "柔软舒适，适合日常运动健身。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 14;
          name = "休闲配饰腰带";
          sku = "A6001";
          category = "配件";
          brand = "森马";
          color = "黑色";
          size = "L";
          purchasePrice = 45.0;
          sellingPrice = 89.9;
          stock = 25;
          minStock = 9;
          description = "百搭实用，彰显生活态度。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 15;
          name = "舒适双肩背包";
          sku = "A6002";
          category = "配件";
          brand = "李宁";
          color = "橙色";
          size = "M";
          purchasePrice = 85.7;
          sellingPrice = 176.9;
          stock = 12;
          minStock = 4;
          description = "轻便柔软，适合户外出行。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 16;
          name = "吸汗运动腕带";
          sku = "A6003";
          category = "配件";
          brand = "太平鸟";
          color = "黄色";
          size = "XL";
          purchasePrice = 19.0;
          sellingPrice = 35.0;
          stock = 48;
          minStock = 15;
          description = "运动必备，健康生活小配件。";
          status = "active";
          createdAt = Time.now();
        },
        {
          id = nextProductId + 17;
          name = "迷彩休闲棒球帽";
          sku = "A6004";
          category = "配件";
          brand = "ONLY";
          color = "棕色";
          size = "M";
          purchasePrice = 39.5;
          sellingPrice = 79.6;
          stock = 39;
          minStock = 11;
          description = "时尚休闲，彰显独特个性品味。";
          status = "active";
          createdAt = Time.now();
        },
      ];

      for (product in products.values()) {
        productMap.add(product.id, product);
        nextProductId += 1;
      };
    };
  };
};
