-- ============================================================
-- UAT CR TRACKER - Database Setup Script
-- Run as: dashboard_user
-- ============================================================

-- Drop table if exists (clean run)
BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE UAT_CR_TRACKER';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

-- Create table
CREATE TABLE UAT_CR_TRACKER (
    CR_ID          VARCHAR2(20)   PRIMARY KEY,
    CR_NAME        VARCHAR2(200)  NOT NULL,
    DESCRIPTION    VARCHAR2(1000),
    ENVIRONMENT    VARCHAR2(50)   NOT NULL,
    USER_GROUP     VARCHAR2(100)  NOT NULL,
    STATUS         VARCHAR2(50)   NOT NULL,
    CREATED_DATE   DATE           DEFAULT SYSDATE,
    UPDATED_DATE   DATE           DEFAULT SYSDATE
);
/

-- Insert 30 sample rows across UAT01-UAT12
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-001','Payment Gateway Upgrade','Upgrade payment gateway to support UPI 2.0','UAT01','Finance Team','Moved To Prod',DATE '2024-01-10',DATE '2024-03-15');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-002','Login Security Enhancement','Implement MFA for all admin users','UAT01','Security Team','Testing In Progress',DATE '2024-01-15',DATE '2024-04-01');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-003','Invoice Auto-Generation','Auto generate invoices on order completion','UAT02','Finance Team','Testing Needed',DATE '2024-01-20',DATE '2024-04-10');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-004','Dashboard Performance Fix','Optimize SQL queries in reporting module','UAT02','IT Operations','Planned To Move',DATE '2024-02-01',DATE '2024-04-12');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-005','Email Notification Module','Send email alerts on CR status change','UAT03','HR Team','Testing In Progress',DATE '2024-02-05',DATE '2024-04-08');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-006','Bulk Upload Feature','Allow bulk upload of employee records via CSV','UAT03','HR Team','Testing Needed',DATE '2024-02-10',DATE '2024-04-14');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-007','Inventory Sync with ERP','Real-time sync between inventory and ERP system','UAT04','Supply Chain Team','Moved To Prod',DATE '2024-02-12',DATE '2024-03-20');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-008','Mobile App SSO','Single sign-on for mobile application','UAT04','IT Operations','On Hold',DATE '2024-02-15',DATE '2024-04-05');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-009','Report Export to PDF','Export all reports to PDF format','UAT05','Finance Team','Planned To Move',DATE '2024-02-20',DATE '2024-04-11');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-010','Customer Portal Revamp','Redesign customer-facing portal UI','UAT05','Customer Success','Testing In Progress',DATE '2024-02-25',DATE '2024-04-13');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-011','Audit Log Implementation','Track all user actions with timestamps','UAT06','Security Team','Testing Needed',DATE '2024-03-01',DATE '2024-04-15');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-012','GSTN Compliance Update','Update tax module for new GSTN rules','UAT06','Finance Team','Moved To Prod',DATE '2024-03-03',DATE '2024-03-28');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-013','Vendor Portal Access','Create vendor self-service login portal','UAT07','Supply Chain Team','Failed',DATE '2024-03-05',DATE '2024-04-07');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-014','Password Policy Enforcement','Enforce password expiry every 90 days','UAT07','Security Team','Testing In Progress',DATE '2024-03-08',DATE '2024-04-10');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-015','Data Archival Process','Archive records older than 3 years','UAT08','IT Operations','On Hold',DATE '2024-03-10',DATE '2024-04-06');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-016','Leave Management Update','Add new leave types and approval workflow','UAT08','HR Team','Testing Needed',DATE '2024-03-12',DATE '2024-04-14');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-017','API Rate Limiting','Implement rate limiting on all public APIs','UAT09','IT Operations','Planned To Move',DATE '2024-03-14',DATE '2024-04-12');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-018','PO Approval Workflow','Multi-level purchase order approval','UAT09','Supply Chain Team','Testing In Progress',DATE '2024-03-16',DATE '2024-04-09');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-019','Employee Self-Service Portal','Let employees update personal info online','UAT10','HR Team','Moved To Prod',DATE '2024-03-18',DATE '2024-04-01');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-020','Real-time Stock Dashboard','Live stock levels dashboard for warehouse','UAT10','Supply Chain Team','Testing Needed',DATE '2024-03-20',DATE '2024-04-15');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-021','Customer Feedback Module','Collect and analyse customer satisfaction scores','UAT11','Customer Success','Testing In Progress',DATE '2024-03-22',DATE '2024-04-08');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-022','Two-Factor Auth for VPN','Add OTP auth for remote VPN access','UAT11','Security Team','Planned To Move',DATE '2024-03-24',DATE '2024-04-11');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-023','Batch Payment Processing','Process bulk vendor payments in one run','UAT12','Finance Team','Testing Needed',DATE '2024-03-26',DATE '2024-04-14');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-024','SLA Monitoring Alerts','Alert when SLA breach threshold is reached','UAT12','IT Operations','Testing In Progress',DATE '2024-03-28',DATE '2024-04-13');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-025','Role-Based Access Control','Granular RBAC for all modules','UAT01','Security Team','On Hold',DATE '2024-04-01',DATE '2024-04-10');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-026','Asset Management Module','Track company assets across locations','UAT02','IT Operations','Failed',DATE '2024-04-02',DATE '2024-04-09');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-027','Payroll Integration','Integrate payroll with attendance system','UAT03','HR Team','Planned To Move',DATE '2024-04-03',DATE '2024-04-12');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-028','Multi-Currency Support','Support USD, EUR, GBP in billing module','UAT04','Finance Team','Testing In Progress',DATE '2024-04-04',DATE '2024-04-14');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-029','Warehouse Bin Management','Assign and track bin locations in warehouse','UAT05','Supply Chain Team','Testing Needed',DATE '2024-04-05',DATE '2024-04-15');
INSERT INTO UAT_CR_TRACKER VALUES ('CR-2024-030','Chat Support Integration','Embed live chat widget on customer portal','UAT06','Customer Success','Moved To Prod',DATE '2024-04-06',DATE '2024-04-13');

COMMIT;

-- Verify
SELECT COUNT(*) AS TOTAL_RECORDS FROM UAT_CR_TRACKER;
SELECT STATUS, COUNT(*) FROM UAT_CR_TRACKER GROUP BY STATUS;
