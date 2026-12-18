// BS-VF-2026
// Financial Intelligence Database Schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url = env("DATABASE_URL")
}

enum UserRole {
  USER
  ANALYST
  ADMIN
}

model User {
  id Int @id @default(autoincrement())
  name String
  email String @unique
  password String
  role UserRole @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  sipRecords SIPRecord[]
}

model Fund {
  id Int @id @default(autoincrement())
  fundName String
  category String
  amc String?
  benchmark String?
  expenseRatio Float?
  riskLevel String?
  createdAt DateTime @default(now())

  schemes Scheme[]
  navHistory FundNAV[]
  performance Performance[]
}

model Scheme {
  id Int @id @default(autoincrement())
  schemeCode String @unique
  schemeName String
  schemeType String?
  fundId Int
  createdAt DateTime @default(now())

  fund Fund @relation(fields: [fundId], references: [id])
}

model FundNAV {
  id Int @id @default(autoincrement())
  fundId Int
  date DateTime
  nav Float

  fund Fund @relation(fields: [fundId], references: [id], onDelete: Cascade)

  @@unique([fundId, date])
  @@index([date])
}

model Performance {
  id Int @id @default(autoincrement())
  fundId Int
  annualReturn Float?
  sharpeRatio Float?
  sortinoRatio Float?
  alpha Float?
  beta Float?
  maxDrawdown Float?
  calculatedAt DateTime @default(now())

  fund Fund @relation(fields: [fundId], references: [id], onDelete: Cascade)

  @@index([fundId, calculatedAt])
}

model SIPRecord {
  id Int @id @default(autoincrement())
  userId Int
  schemeCode String
  amount Float
  transactionDate DateTime
  status String @default("ACTIVE")
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, transactionDate])
}

model State {
  id Int @id @default(autoincrement())
  name String @unique
  districts District[]
}

model District {
  id Int @id @default(autoincrement())
  name String
  stateId Int

  state State @relation(fields: [stateId], references: [id])
  subDistricts SubDistrict[]

  @@unique([name, stateId])
}

model SubDistrict {
  id Int @id @default(autoincrement())
  name String
  districtId Int

  district District @relation(fields: [districtId], references: [id])
  villages Village[]

  @@unique([name, districtId])
}

model Village {
  id Int @id @default(autoincrement())
  name String
  subDistrictId Int

  subDistrict SubDistrict @relation(fields: [subDistrictId], references: [id])

  @@unique([name, subDistrictId])
  @@index([name])
}

