DROP DATABASE IF EXISTS recycling;

CREATE DATABASE recycling
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE recycling;


-- Treatment centers
CREATE TABLE treatment_center (
  center_id     INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  city          VARCHAR(100) NOT NULL,
  address       VARCHAR(150),
  capacity_tons DECIMAL(10,2) NOT NULL DEFAULT 0,
  opening_date  DATE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE
);


-- Waste types
CREATE TABLE waste_type (
  waste_type_id INT AUTO_INCREMENT PRIMARY KEY,
  label         VARCHAR(80) NOT NULL,
  category      ENUM('plastic','glass','paper','cardboard','metal',
                     'organic','electronic','textile','hazardous','other') NOT NULL,
  is_recyclable BOOLEAN NOT NULL DEFAULT TRUE,
  price_per_ton DECIMAL(8,2) NOT NULL DEFAULT 0,
  color_code    CHAR(7)
);


-- Collection points
CREATE TABLE collection_point (
  point_id   INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  point_type ENUM('street_bin','drop_off_center','container','business') NOT NULL,
  address    VARCHAR(150),
  city       VARCHAR(80) NOT NULL,
  latitude   DECIMAL(9,6),
  longitude  DECIMAL(9,6),
  center_id  INT,
  CONSTRAINT fk_point_center
    FOREIGN KEY (center_id) REFERENCES treatment_center(center_id)
    ON DELETE SET NULL
);


-- Collection runs
CREATE TABLE collection (
  collection_id   INT AUTO_INCREMENT PRIMARY KEY,
  point_id        INT NOT NULL,
  center_id       INT NOT NULL,
  collection_date DATE NOT NULL,
  vehicle_plate   VARCHAR(15),
  driver_name     VARCHAR(100),
  status          ENUM('planned','in_progress','completed','cancelled')
                    NOT NULL DEFAULT 'planned',
  problem_note    VARCHAR(255),   -- why the round was cancelled (driver round, UC-B)
  CONSTRAINT fk_collection_point
    FOREIGN KEY (point_id) REFERENCES collection_point(point_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_collection_center
    FOREIGN KEY (center_id) REFERENCES treatment_center(center_id)
    ON DELETE RESTRICT
);


-- Link table between collection and waste_type
CREATE TABLE collection_waste (
  collection_id INT NOT NULL,
  waste_type_id INT NOT NULL,
  quantity_kg   DECIMAL(10,2) NOT NULL,
  is_sorted     BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (collection_id, waste_type_id),
  CONSTRAINT fk_cw_collection
    FOREIGN KEY (collection_id) REFERENCES collection(collection_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_cw_waste
    FOREIGN KEY (waste_type_id) REFERENCES waste_type(waste_type_id)
    ON DELETE RESTRICT
);


-- Users who can log in (drivers and managers); visitors need no account
CREATE TABLE app_user (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50) NOT NULL UNIQUE,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash CHAR(60) NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  role          ENUM('driver','manager') NOT NULL DEFAULT 'driver',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    DATE NOT NULL
);


-- 1. Treatment Centers (10 records)
INSERT INTO treatment_center (name, city, address, capacity_tons, opening_date, is_active) VALUES
('EcoRecycle Hub Paris Nord', 'Paris', '12 Rue de la Chapelle', 2500.00, '2018-03-15', TRUE),
('Centre de Tri de Lyon Gerland', 'Lyon', '45 Rue Marcel Mérieux', 1800.00, '2019-06-01', TRUE),
('Marseille Recyclage Littoral', 'Marseille', '8 Boulevard National', 2200.00, '2017-09-20', TRUE),
('Bordeaux Ouest Valorisation', 'Bordeaux', '19 Avenue de la Jallère', 1400.00, '2020-01-10', TRUE),
('Toulouse Sud Traitement Vert', 'Toulouse', '3 Rue Paulin Talabot', 1650.00, '2021-04-12', TRUE),
('Nantes Métropole Valorisation', 'Nantes', '77 Boulevard de la Prairie', 1300.00, '2020-11-05', TRUE),
('Lille Flandres Tri Moderne', 'Lille', '102 Rue Jean Jaurès', 1950.00, '2016-08-18', TRUE),
('Strasbourg Eco-Plaine', 'Strasbourg', '14 Route du Rhin', 1100.00, '2022-02-28', TRUE),
('Nice Provence Recyclage', 'Nice', '61 Corniche des Cévennes', 1250.00, '2019-10-14', TRUE),
('Rennes Bretagne Traitement', 'Rennes', '28 Rue de Lorient', 1500.00, '2021-07-01', TRUE);


-- 2. Waste Types (10 records)
INSERT INTO waste_type (label, category, is_recyclable, price_per_ton, color_code) VALUES
('PET Plastic Bottles', 'plastic', TRUE, 220.00, '#00A86B'),
('Clear Glass Bottles & Jars', 'glass', TRUE, 85.00, '#2E8B57'),
('Corrugated Cardboard', 'cardboard', TRUE, 140.00, '#8B5A2B'),
('Office & Newsprint Paper', 'paper', TRUE, 110.00, '#4682B4'),
('Aluminium Beverage Cans', 'metal', TRUE, 950.00, '#708090'),
('Organic Food Scraps', 'organic', TRUE, 45.00, '#556B2F'),
('Household Batteries & Accus', 'hazardous', TRUE, 600.00, '#B22222'),
('Used Textiles & Garments', 'textile', TRUE, 180.00, '#9370DB'),
('Electronic Small Appliances', 'electronic', TRUE, 420.00, '#FF8C00'),
('Non-Recyclable Residual Waste', 'other', FALSE, 25.00, '#2F4F4F');


-- 3. Collection Points (10 records)
INSERT INTO collection_point (name, point_type, address, city, latitude, longitude, center_id) VALUES
('Place de la République Eco-Point', 'street_bin', '1 Place de la République', 'Paris', 48.867566, 2.363843, 1),
('Gare de Lyon Drop-off Point', 'drop_off_center', 'Pl. Louis-Armand', 'Paris', 48.844304, 2.374377, 1),
('Bellecour Containers', 'container', 'Place Bellecour', 'Lyon', 45.757814, 4.832011, 2),
('Vieux Port Tri Urbain', 'street_bin', '34 Quai des Belges', 'Marseille', 43.295251, 5.374491, 3),
('Prado Drop Center', 'drop_off_center', '120 Avenue du Prado', 'Marseille', 43.272110, 5.388920, 3),
('Quinconces Eco-Hub', 'container', 'Place des Quinconces', 'Bordeaux', 44.845800, -0.573900, 4),
('Capitole Eco-Point', 'street_bin', 'Place du Capitole', 'Toulouse', 43.604652, 1.444209, 5),
('Commerce Drop-off Zone', 'drop_off_center', 'Place du Commerce', 'Nantes', 47.213300, -1.558300, 6),
('Grand Place Tri Collectif', 'container', 'Grand Place', 'Lille', 50.636900, 3.063300, 7),
('Kleber Green Spot', 'street_bin', 'Place Kléber', 'Strasbourg', 48.583400, 7.745500, 8);


-- 4. Collections / Truck Runs (10 records)
INSERT INTO collection (point_id, center_id, collection_date, vehicle_plate, driver_name, status) VALUES
(1, 1, '2026-09-01', 'AB-123-CD', 'Marc Dupont', 'completed'),
(2, 1, '2026-09-02', 'AB-123-CD', 'Marc Dupont', 'completed'),
(3, 2, '2026-09-03', 'EF-456-GH', 'Claire Vasseur', 'completed'),
(4, 3, '2026-09-04', 'IJ-789-KL', 'Karim Benali', 'completed'),
(5, 3, '2026-09-05', 'IJ-789-KL', 'Karim Benali', 'completed'),
(6, 4, '2026-09-06', 'MN-012-OP', 'Sophie Martin', 'completed'),
(7, 5, '2026-09-07', 'QR-345-ST', 'Lucas Mercier', 'completed'),
(8, 6, '2026-09-08', 'UV-678-WX', 'Julien Moreau', 'in_progress'),
(9, 7, '2026-09-09', 'YZ-901-AB', 'Thomas Leroux', 'planned'),
(10, 8, '2026-09-10', 'CD-234-EF', 'Nicolas Petit', 'planned');


-- 5. Collection Waste / Weighing Details (12 records)
INSERT INTO collection_waste (collection_id, waste_type_id, quantity_kg, is_sorted) VALUES
(1, 1, 350.50, TRUE),   -- Paris run 1: PET Plastic
(1, 3, 520.00, TRUE),   -- Paris run 1: Cardboard
(2, 2, 890.00, TRUE),   -- Paris run 2: Glass
(2, 10, 410.00, FALSE), -- Paris run 2: Residual non-recyclable
(3, 1, 280.00, TRUE),   -- Lyon run 3: PET Plastic
(3, 5, 145.20, TRUE),   -- Lyon run 3: Aluminium cans
(4, 2, 750.00, TRUE),   -- Marseille run 4: Glass
(4, 4, 310.00, TRUE),   -- Marseille run 4: Paper
(5, 6, 620.00, TRUE),   -- Marseille run 5: Organic waste
(6, 3, 480.00, TRUE),   -- Bordeaux run 6: Cardboard
(7, 1, 210.00, TRUE),   -- Toulouse run 7: Plastic
(7, 9, 115.00, TRUE);   -- Toulouse run 7: Electronics


-- 5b. More collection rounds (October - December 2026, ids 11 to 24) and their waste,
--     so the Statistics page has several months and the drivers have upcoming rounds.
--     The two cancelled rounds were reported by their driver (problem_note).
INSERT INTO collection (point_id, center_id, collection_date, vehicle_plate, driver_name, status, problem_note) VALUES
(1, 1, '2026-10-06', 'AB-123-CD', 'Marc Dupont', 'completed', NULL),
(3, 2, '2026-10-08', 'EF-456-GH', 'Claire Vasseur', 'completed', NULL),
(8, 6, '2026-10-14', 'UV-678-WX', 'Julien Moreau', 'completed', NULL),
(9, 7, '2026-10-20', 'YZ-901-AB', 'Thomas Leroux', 'cancelled', 'Road works: the street was closed, the bins could not be reached'),
(4, 3, '2026-10-27', 'IJ-789-KL', 'Karim Benali', 'completed', NULL),
(2, 1, '2026-11-04', 'AB-123-CD', 'Marc Dupont', 'completed', NULL),
(10, 8, '2026-11-10', 'CD-234-EF', 'Nicolas Petit', 'completed', NULL),
(6, 4, '2026-11-17', 'MN-012-OP', 'Sophie Martin', 'completed', NULL),
(7, 5, '2026-11-24', 'QR-345-ST', 'Lucas Mercier', 'cancelled', 'Access blocked by parked cars, no way to reach the container'),
(5, 3, '2026-11-30', 'IJ-789-KL', 'Karim Benali', 'completed', NULL),
(1, 1, '2026-12-03', 'AB-123-CD', 'Marc Dupont', 'planned', NULL),
(2, 1, '2026-12-03', 'AB-123-CD', 'Marc Dupont', 'planned', NULL),
(3, 2, '2026-12-07', 'EF-456-GH', 'Claire Vasseur', 'planned', NULL),
(9, 7, '2026-12-10', 'YZ-901-AB', 'Thomas Leroux', 'planned', NULL);

INSERT INTO collection_waste (collection_id, waste_type_id, quantity_kg, is_sorted) VALUES
(11, 1, 410.00, TRUE),  -- Paris: PET Plastic
(11, 5, 95.50, TRUE),   -- Paris: Aluminium cans
(11, 10, 380.00, FALSE),-- Paris: Residual
(12, 2, 640.00, TRUE),  -- Lyon: Glass
(12, 4, 260.00, TRUE),  -- Lyon: Paper
(13, 3, 720.00, TRUE),  -- Nantes: Cardboard
(13, 8, 140.00, TRUE),  -- Nantes: Textiles
(15, 6, 980.00, TRUE),  -- Marseille: Organic
(15, 1, 300.00, FALSE), -- Marseille: PET Plastic, not sorted
(16, 2, 910.00, TRUE),  -- Paris: Glass
(16, 7, 35.00, TRUE),   -- Paris: Batteries
(17, 3, 450.00, TRUE),  -- Strasbourg: Cardboard
(17, 10, 290.00, FALSE),-- Strasbourg: Residual
(18, 4, 530.00, TRUE),  -- Bordeaux: Paper
(18, 9, 160.00, TRUE),  -- Bordeaux: Electronics
(20, 6, 1150.00, TRUE), -- Marseille: Organic
(20, 5, 120.00, TRUE);  -- Marseille: Aluminium cans


-- 6. Users (11 records) - test password for every account: password123 (bcrypt hash)
INSERT INTO app_user (username, email, password_hash, full_name, role, is_active, created_at) VALUES
('jvenot', 'jvenot@recycling.example', '$2b$10$aRxtoxziK6MoSmEyLWAvk.kra8fZiRB7CIgRYOCIkTWZfNMJ/KBHu', 'Jules Venot', 'manager', TRUE, '2026-09-03'),
('aberthelot', 'aberthelot@recycling.example', '$2b$10$HIQFIA3GsXTSeKJqWdB4nu4EnYh6Nkijbz/nrsEbz6HmRHbvgQw7q', 'Amadeo Berthelot', 'manager', TRUE, '2026-09-03'),
('hdaccache', 'hdaccache@recycling.example', '$2b$10$hP7eAUZ35qUSk93O2mAKKeGPSv8dZlBP.AsfPHARN3Qd5qnCqwcSm', 'Hadi Daccache', 'manager', TRUE, '2026-09-03'),
('mdupont', 'mdupont@recycling.example', '$2b$10$22jZEdnJGbzy1Ek9w2abseSAtoB3Uf7N2oDWpWbMawKjS2Usz1L/y', 'Marc Dupont', 'driver', TRUE, '2026-09-05'),
('cvasseur', 'cvasseur@recycling.example', '$2b$10$5F9PCwvwws.YxtXjCr9N4eMimBiuGj.OzA0r1X3cHf8SwDATF2.8q', 'Claire Vasseur', 'driver', TRUE, '2026-09-05'),
('kbenali', 'kbenali@recycling.example', '$2b$10$9BFvs3po30g9tNA10Y5md.fr.TwP3zfW.l3SXQawqvPR5H/sUUthO', 'Karim Benali', 'driver', TRUE, '2026-09-06'),
('smartin', 'smartin@recycling.example', '$2b$10$vu.n92hnJtnEEYPDVKQZS.zYx5FoKxcAPW9VE6cTGzJFKSLG5nEgC', 'Sophie Martin', 'driver', TRUE, '2026-09-06'),
('lmercier', 'lmercier@recycling.example', '$2b$10$jEpkqUt5Kb4UWPpeYun5fuhST1LStbVPut54GuOzHf3lkbqoDX2L.', 'Lucas Mercier', 'driver', TRUE, '2026-09-07'),
('jmoreau', 'jmoreau@recycling.example', '$2b$10$8gOFnf0INyimGeQVepPb1uTyAYE8dyZn5sZV9VGM1BDOoi3ipZE5y', 'Julien Moreau', 'driver', TRUE, '2026-09-07'),
('tleroux', 'tleroux@recycling.example', '$2b$10$l81cJw87Os6cwCqocTHjLuV2atihVMfBIkm0U9SSty0mteHiKM9R2', 'Thomas Leroux', 'driver', TRUE, '2026-09-08'),
('npetit', 'npetit@recycling.example', '$2b$10$xOTlh5LHD0akYgCW9QPhLOgUNeThjBo2pR2IqCi5i2BSUkcBj8WhS', 'Nicolas Petit', 'driver', TRUE, '2026-09-08');


-- ============================================================
-- 7. Statistics views (business logic, used by /api/stats)
-- Only 'completed' collections count: planned or cancelled ones
-- have not brought any waste to a center yet.
-- ============================================================

-- Per waste type: number of collections, total kg / tons and estimated revenue
DROP VIEW IF EXISTS v_waste_by_type;
CREATE VIEW v_waste_by_type AS
SELECT wt.waste_type_id,
       wt.label,
       wt.category,
       wt.color_code,
       wt.is_recyclable,
       wt.price_per_ton,
       COUNT(DISTINCT c.collection_id)                    AS collection_count,
       SUM(cw.quantity_kg)                                AS total_kg,
       ROUND(SUM(cw.quantity_kg) / 1000, 3)               AS total_tons,
       ROUND(SUM(cw.quantity_kg) / 1000 * wt.price_per_ton, 2) AS estimated_revenue
  FROM collection_waste cw
  JOIN waste_type wt ON wt.waste_type_id = cw.waste_type_id
  JOIN collection c  ON c.collection_id  = cw.collection_id
 WHERE c.status = 'completed'
 GROUP BY wt.waste_type_id, wt.label, wt.category, wt.color_code,
          wt.is_recyclable, wt.price_per_ton;

-- Per treatment center: tons received vs capacity.
-- LEFT JOIN so that a center with no collection still appears (0 tons).
-- The status test is in the ON clause, otherwise those centers would be filtered out.
DROP VIEW IF EXISTS v_center_load;
CREATE VIEW v_center_load AS
SELECT tc.center_id,
       tc.name,
       tc.city,
       tc.capacity_tons,
       COUNT(DISTINCT c.collection_id)                         AS collection_count,
       ROUND(COALESCE(SUM(cw.quantity_kg), 0) / 1000, 3)       AS received_tons,
       ROUND(COALESCE(SUM(cw.quantity_kg), 0) / 1000
             / NULLIF(tc.capacity_tons, 0) * 100, 2)           AS usage_percent
  FROM treatment_center tc
  LEFT JOIN collection c        ON c.center_id = tc.center_id AND c.status = 'completed'
  LEFT JOIN collection_waste cw ON cw.collection_id = c.collection_id
 GROUP BY tc.center_id, tc.name, tc.city, tc.capacity_tons;

-- Per treatment center: share of the kg that is recyclable AND sorted.
-- recycling_rate is NULL when the center has received nothing (no division by 0).
DROP VIEW IF EXISTS v_recycling_rate;
CREATE VIEW v_recycling_rate AS
SELECT tc.center_id,
       tc.name,
       tc.city,
       COALESCE(SUM(cw.quantity_kg), 0)                        AS total_kg,
       COALESCE(SUM(CASE WHEN wt.is_recyclable AND cw.is_sorted
                         THEN cw.quantity_kg ELSE 0 END), 0)   AS recycled_kg,
       ROUND(SUM(CASE WHEN wt.is_recyclable AND cw.is_sorted
                      THEN cw.quantity_kg ELSE 0 END)
             / NULLIF(SUM(cw.quantity_kg), 0) * 100, 1)        AS recycling_rate
  FROM treatment_center tc
  LEFT JOIN collection c        ON c.center_id = tc.center_id AND c.status = 'completed'
  LEFT JOIN collection_waste cw ON cw.collection_id = c.collection_id
  LEFT JOIN waste_type wt       ON wt.waste_type_id = cw.waste_type_id
 GROUP BY tc.center_id, tc.name, tc.city;

-- Per month ('YYYY-MM'): every collection (all statuses), the completed ones and the kg.
-- COUNT(DISTINCT ...) because the JOIN gives one row per waste line of a collection.
DROP VIEW IF EXISTS v_monthly_collections;
CREATE VIEW v_monthly_collections AS
SELECT DATE_FORMAT(c.collection_date, '%Y-%m')                          AS month,
       COUNT(DISTINCT c.collection_id)                                   AS collection_count,
       COUNT(DISTINCT CASE WHEN c.status = 'completed' THEN c.collection_id END) AS completed_count,
       COALESCE(SUM(cw.quantity_kg), 0)                                  AS total_kg
  FROM collection c
  LEFT JOIN collection_waste cw ON cw.collection_id = c.collection_id
 GROUP BY DATE_FORMAT(c.collection_date, '%Y-%m');
