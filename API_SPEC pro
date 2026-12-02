openapi: 3.0.3

info:
  title: Financial Intelligence Analytics Platform API
  description: >
    REST API for financial data management,
    financial analytics, machine learning predictions,
    and dashboard operations.
  version: 1.0.0

servers:
  - url: http://localhost:5000/api
    description: Local Development Server

tags:
  - name: Health
  - name: Transactions
  - name: Analytics
  - name: Predictions

paths:

  /health:
    get:
      tags:
        - Health
      summary: Check API status
      responses:
        '200':
          description: API is running successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    example: healthy

  /transactions:
    get:
      tags:
        - Transactions
      summary: Retrieve financial transactions
      responses:
        '200':
          description: Transactions retrieved successfully
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Transaction'

    post:
      tags:
        - Transactions
      summary: Add a financial transaction
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TransactionInput'
      responses:
        '201':
          description: Transaction created successfully
        '400':
          description: Invalid transaction data

  /transactions/{id}:
    get:
      tags:
        - Transactions
      summary: Retrieve a transaction by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Transaction details
        '404':
          description: Transaction not found

    delete:
      tags:
        - Transactions
      summary: Delete a transaction
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Transaction deleted successfully
        '404':
          description: Transaction not found

  /analytics/summary:
    get:
      tags:
        - Analytics
      summary: Get financial summary
      responses:
        '200':
          description: Financial summary generated
          content:
            application/json:
              schema:
                type: object
                properties:
                  totalRevenue:
                    type: number
                  totalExpenses:
                    type: number
                  totalProfit:
                    type: number
                  transactionCount:
                    type: integer

  /analytics/trends:
    get:
      tags:
        - Analytics
      summary: Get financial trends
      responses:
        '200':
          description: Financial trends retrieved
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    period:
                      type: string
                    revenue:
                      type: number
                    expenses:
                      type: number
                    profit:
                      type: number

  /predictions/revenue:
    post:
      tags:
        - Predictions
      summary: Predict future revenue using ML
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                historicalRevenue:
                  type: array
                  items:
                    type: number
              required:
                - historicalRevenue
      responses:
        '200':
          description: Revenue prediction generated
          content:
            application/json:
              schema:
                type: object
                properties:
                  predictedRevenue:
                    type: number
                  model:
                    type: string
                    example: Random Forest Regression

components:
  schemas:

    TransactionInput:
      type: object
      required:
        - amount
        - type
        - category
        - date
      properties:
        amount:
          type: number
          example: 5000
        type:
          type: string
          enum:
            - income
            - expense
        category:
          type: string
          example: Sales
        date:
          type: string
          format: date
          example: '2026-12-01'
        description:
          type: string
          example: Monthly business revenue

    Transaction:
      allOf:
        - $ref: '#/components/schemas/TransactionInput'
        - type: object
          properties:
            id:
              type: integer
              example: 1

