CREATE TABLE IF NOT EXISTS states (
    state_id SERIAL PRIMARY KEY,
    state_code VARCHAR(20) UNIQUE,
    state_name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS districts (
    district_id SERIAL PRIMARY KEY,
    district_code VARCHAR(30),
    district_name VARCHAR(150) NOT NULL,
    state_id INT REFERENCES states(state_id)
);

CREATE TABLE IF NOT EXISTS subdistricts (
    subdistrict_id SERIAL PRIMARY KEY,
    subdistrict_code VARCHAR(30),
    subdistrict_name VARCHAR(150) NOT NULL,
    district_id INT REFERENCES districts(district_id)
);

CREATE TABLE IF NOT EXISTS villages (
    village_id SERIAL PRIMARY KEY,
    village_code VARCHAR(30),
    village_name VARCHAR(150) NOT NULL,
    subdistrict_id INT REFERENCES subdistricts(subdistrict_id)
);

CREATE TABLE IF NOT EXISTS pincodes (
    pincode_id SERIAL PRIMARY KEY,
    pincode VARCHAR(6) NOT NULL,
    village_id INT REFERENCES villages(village_id)
);

CREATE INDEX idx_state_name
ON states(state_name);

CREATE INDEX idx_district_name
ON districts(district_name);

CREATE INDEX idx_village_name
ON villages(village_name);

CREATE INDEX idx_pincode
ON pincodes(pincode);

