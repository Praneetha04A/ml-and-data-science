CREATE TABLE IF NOT EXISTS funds (
    id SERIAL PRIMARY KEY,

    scheme_code VARCHAR(50) UNIQUE NOT NULL,

    fund_name VARCHAR(255) NOT NULL,

    fund_house VARCHAR(255),

    category VARCHAR(100),

    sub_category VARCHAR(100),

    scheme_type VARCHAR(100),

    latest_nav DECIMAL(15,6),

    nav_date DATE,

    inception_date DATE,

    expense_ratio DECIMAL(8,4),

    aum DECIMAL(20,2),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_fund_name
ON funds(fund_name);

CREATE INDEX idx_fund_category
ON funds(category);

CREATE INDEX idx_scheme_code
ON funds(scheme_code);

