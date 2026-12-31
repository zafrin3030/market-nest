-- MarketNest COMPLETE DATABASE SETUP — MySQL 8.4 — FINAL TECHNICAL BASELINE; FRESH INSTALL ONLY
-- Static validation passed; MySQL 8.4 runtime execution not performed in preparation environment.
-- No DROP. No seed data. Do not use as an in-place migration.
CREATE DATABASE IF NOT EXISTS `marketnest` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `marketnest`;
SET FOREIGN_KEY_CHECKS=0;

-- ===== Baseline ERD v14.1 (212 tables) =====
-- ERD v14 Final — MySQL 8.4.x draft DDL (InnoDB, utf8mb4). DO NOT EXECUTE against live DB without migration review.
-- Stack: Java 21 + Spring Boot + Angular + MySQL 8.4. Money DECIMAL(14,2), WAC DECIMAL(14,4), timestamps UTC.
-- Finance 1A/2C/3A/4A and Stage 1 V14-1A..6A preserved. All 42 Stage 2 decisions resolved (see Architecture Decision Log).
SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE `account_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_account_status_history_user_id` (`user_id`),
  KEY `idx_account_status_history_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_account_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `age_verification_events` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Age-check event record',
 `sales_order_id` BIGINT NULL COMMENT 'Age-check event record',
 `pos_session_id` BIGINT NULL COMMENT 'Age-check event record',
 `method` VARCHAR(64) NULL COMMENT 'Age-check event record',
 `result` VARCHAR(255) NULL COMMENT 'Age-check event record',
 `actor_user_id` BIGINT NULL COMMENT 'Age-check event record',
 `verified_at` DATETIME(6) NULL COMMENT 'Age-check event record',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_age_verification_events_sales_order_id` (`sales_order_id`),
  KEY `idx_age_verification_events_pos_session_id` (`pos_session_id`),
  KEY `idx_age_verification_events_actor_user_id` (`actor_user_id`),
  KEY `idx_age_verification_events_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `approval_policies` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Sensitive-action thresholds by scope',
 `sensitive_action_config_id` BIGINT NULL COMMENT 'Sensitive-action thresholds by scope',
 `scope_type` VARCHAR(64) NULL COMMENT 'Sensitive-action thresholds by scope',
 `business_id` BIGINT NULL COMMENT 'Sensitive-action thresholds by scope',
 `location_id` BIGINT NULL COMMENT 'Sensitive-action thresholds by scope',
 `threshold_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Sensitive-action thresholds by scope',
 `threshold_percent` DECIMAL(7,4) NULL COMMENT 'Sensitive-action thresholds by scope',
 `status` VARCHAR(64) NULL COMMENT 'Sensitive-action thresholds by scope',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_approval_policies_sensitive_action_config_id` (`sensitive_action_config_id`),
  KEY `idx_approval_policies_business_id` (`business_id`),
  KEY `idx_approval_policies_location_id` (`location_id`),
  KEY `idx_approval_policies_status` (`status`),
  KEY `idx_approval_policies_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `areas` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `district_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name_bn` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `postal_code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_areas_code` (`code`),
  UNIQUE KEY `uk_areas_1` (`district_id`, `name`),
  KEY `idx_areas_district_id` (`district_id`),
  KEY `idx_areas_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `attachment_owners` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
 `attachment_id` BIGINT NOT NULL COMMENT 'Attachment (typed ownership, exactly one owner)',
 `business_id` BIGINT NULL COMMENT 'Typed owner FK -> businesses.id',
 `user_id` BIGINT NULL COMMENT 'Typed owner FK -> users.id',
 `product_id` BIGINT NULL COMMENT 'Typed owner FK -> products.id',
 `sales_order_id` BIGINT NULL COMMENT 'Typed owner FK -> sales_orders.id',
 `business_order_id` BIGINT NULL COMMENT 'Typed owner FK -> business_orders.id',
 `return_request_id` BIGINT NULL COMMENT 'Typed owner FK -> return_requests.id',
 `supplier_id` BIGINT NULL COMMENT 'Typed owner FK -> suppliers.id',
 `business_licence_id` BIGINT NULL COMMENT 'Typed owner FK -> business_licences.id',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 `version` INT NOT NULL DEFAULT 0,
 `employee_id` BIGINT NULL COMMENT 'Typed owner FK -> employees.id',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_attachment_owners_attachment` (`attachment_id`),
  CONSTRAINT `chk_attachment_owners_exactly_one` CHECK ((business_id IS NOT NULL) + (user_id IS NOT NULL) + (product_id IS NOT NULL) + (sales_order_id IS NOT NULL) + (business_order_id IS NOT NULL) + (return_request_id IS NOT NULL) + (supplier_id IS NOT NULL) + (business_licence_id IS NOT NULL) + (employee_id IS NOT NULL) = 1),
  KEY `idx_attachment_owners_attachment_id` (`attachment_id`),
  KEY `idx_attachment_owners_business_id` (`business_id`),
  KEY `idx_attachment_owners_user_id` (`user_id`),
  KEY `idx_attachment_owners_product_id` (`product_id`),
  KEY `idx_attachment_owners_sales_order_id` (`sales_order_id`),
  KEY `idx_attachment_owners_business_order_id` (`business_order_id`),
  KEY `idx_attachment_owners_return_request_id` (`return_request_id`),
  KEY `idx_attachment_owners_supplier_id` (`supplier_id`),
  KEY `idx_attachment_owners_business_licence_id` (`business_licence_id`),
  KEY `idx_attachment_owners_employee_id` (`employee_id`),
  KEY `idx_attachment_owners_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `attachments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_url` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_size_bytes` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `uploaded_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_attachments_uploaded_by_user_id` (`uploaded_by_user_id`),
  KEY `idx_attachments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `attendance_records` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending HR scope',
 `attendance_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `check_in_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `check_out_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `marked_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_attendance_records_1` (`user_id`, `attendance_date`),
  UNIQUE KEY `uk_attendance_business_user_date` (`business_id`, `user_id`, `attendance_date`),
  KEY `idx_attendance_records_user_id` (`user_id`),
  KEY `idx_attendance_records_marked_by_user_id` (`marked_by_user_id`),
  KEY `idx_attendance_records_employee_id` (`employee_id`),
  KEY `idx_attendance_records_status` (`status`),
  KEY `idx_attendance_records_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `attribute_definitions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Typed catalogue attributes',
 `owner_scope` VARCHAR(255) NULL COMMENT 'Typed catalogue attributes',
 `business_id` BIGINT NULL COMMENT 'Typed catalogue attributes',
 `code` VARCHAR(64) NULL COMMENT 'Typed catalogue attributes',
 `name` VARCHAR(255) NULL COMMENT 'Typed catalogue attributes',
 `data_type` VARCHAR(255) NULL COMMENT 'Typed catalogue attributes',
 `unit_id` BIGINT NULL COMMENT 'Typed catalogue attributes',
 `validation` VARCHAR(255) NULL COMMENT 'Typed catalogue attributes',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_attribute_definitions_business_id` (`business_id`),
  KEY `idx_attribute_definitions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `attribute_options` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Allowed attribute values',
 `attribute_definition_id` BIGINT NULL COMMENT 'Allowed attribute values',
 `value` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Allowed attribute values',
 `label` VARCHAR(255) NULL COMMENT 'Allowed attribute values',
 `sort_order` VARCHAR(255) NULL COMMENT 'Allowed attribute values',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_attribute_options_attribute_definition_id` (`attribute_definition_id`),
  KEY `idx_attribute_options_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `audit_logs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_role` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entity_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entity_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `before_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `after_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `ip_address` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `occurred_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NULL COMMENT 'Audit business scope',
 `location_id` BIGINT NULL COMMENT 'Audit location scope',
 `pos_terminal_id` BIGINT NULL COMMENT 'Audit terminal context',
  PRIMARY KEY (`id`),
  KEY `idx_audit_logs_actor_user_id` (`actor_user_id`),
  KEY `idx_audit_logs_business_id` (`business_id`),
  KEY `idx_audit_logs_location_id` (`location_id`),
  KEY `idx_audit_logs_pos_terminal_id` (`pos_terminal_id`),
  KEY `idx_audit_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `backup_restore_logs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `backup_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `restored_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `started_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `completed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_backup_restore_logs_backup_id` (`backup_id`),
  KEY `idx_backup_restore_logs_restored_by_user_id` (`restored_by_user_id`),
  KEY `idx_backup_restore_logs_status` (`status`),
  KEY `idx_backup_restore_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `backups` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `backup_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `backup_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_location` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `size_bytes` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `checksum` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'COMPLETED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `started_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `completed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `retention_until` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_backups_backup_reference` (`backup_reference`),
  KEY `idx_backups_status` (`status`),
  KEY `idx_backups_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `brands` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `logo_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_brands_name` (`name`),
  KEY `idx_brands_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `bundle_components` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Bundle/composite composition',
 `parent_variant_id` BIGINT NULL COMMENT 'Bundle/composite composition',
 `component_variant_id` BIGINT NULL COMMENT 'Bundle/composite composition',
 `quantity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Bundle/composite composition',
 `uom_id` BIGINT NULL COMMENT 'Bundle/composite composition',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_bundle_components_component_variant_id` (`component_variant_id`),
  KEY `idx_bundle_components_uom_id` (`uom_id`),
  KEY `idx_bundle_components_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_channel_configs` (
 `minimum_order_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Minimum basket scoped by channel/location/method; history retained',
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Channels enabled per business',
 `business_id` BIGINT NULL COMMENT 'Channels enabled per business',
 `channel_id` BIGINT NULL COMMENT 'Channels enabled per business',
 `location_id` BIGINT NULL COMMENT 'Channels enabled per business',
 `storefront_id` BIGINT NULL COMMENT 'Channels enabled per business',
 `status` VARCHAR(64) NULL COMMENT 'Channels enabled per business',
 `effective_from` DATETIME(6) NULL COMMENT 'Channels enabled per business',
 `effective_to` DATETIME(6) NULL COMMENT 'Channels enabled per business',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_business_channel_configs_business_id_channel_id` (`business_id`, `channel_id`),
  KEY `idx_business_channel_configs_business_id` (`business_id`),
  KEY `idx_business_channel_configs_channel_id` (`channel_id`),
  KEY `idx_business_channel_configs_location_id` (`location_id`),
  KEY `idx_business_channel_configs_storefront_id` (`storefront_id`),
  KEY `idx_business_channel_configs_status` (`status`),
  KEY `idx_business_channel_configs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_licences` (
 `licence_number` VARCHAR(64) NULL COMMENT 'Typed licence document row with validity/verification',
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Business/location licence & registration documents',
 `business_id` BIGINT NULL COMMENT 'Business/location licence & registration documents',
 `location_id` BIGINT NULL COMMENT 'Business/location licence & registration documents',
 `document_type` VARCHAR(255) NULL COMMENT 'Business/location licence & registration documents',
 `issuing_authority` VARCHAR(255) NULL COMMENT 'Business/location licence & registration documents',
 `valid_from` VARCHAR(255) NULL COMMENT 'Business/location licence & registration documents',
 `valid_to` VARCHAR(255) NULL COMMENT 'Business/location licence & registration documents',
 `verification_status` VARCHAR(255) NULL COMMENT 'Business/location licence & registration documents',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_business_licences_business_id` (`business_id`),
  KEY `idx_business_licences_location_id` (`location_id`),
  KEY `idx_business_licences_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_memberships` (
 `user_id` BIGINT NOT NULL COMMENT 'Owner becomes membership with owner role; multiple members possible',
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'User membership/ownership of a business',
 `business_id` BIGINT NULL COMMENT 'User membership/ownership of a business',
 `membership_status` VARCHAR(255) NULL COMMENT 'User membership/ownership of a business',
 `joined_at` DATETIME(6) NULL COMMENT 'User membership/ownership of a business',
 `revoked_at` DATETIME(6) NULL COMMENT 'User membership/ownership of a business',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
 `ownership_share_percent` DECIMAL(7,4) NULL COMMENT 'Stage 2 decision-driven',
 `member_role` VARCHAR(64) NOT NULL DEFAULT 'MEMBER' COMMENT 'Stage 2 decision-driven',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_business_memberships_id_business_user` (`id`, `business_id`, `user_id`),
  KEY `idx_business_memberships_user_id` (`user_id`),
  KEY `idx_business_memberships_business_id` (`business_id`),
  KEY `idx_business_memberships_status` (`status`),
  KEY `idx_business_memberships_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_order_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_role` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_business_order_status_history_business_order_id` (`business_order_id`),
  KEY `idx_business_order_status_history_actor_user_id` (`actor_user_id`),
  KEY `idx_business_order_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_orders` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `sales_order_id` BIGINT NOT NULL COMMENT 'Sales-order core',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `order_status` VARCHAR(64) NOT NULL DEFAULT 'PLACED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_subtotal` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_discount_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_discount_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `after_discount_subtotal` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_charge_locked` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_charge_collected` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_waived_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_discount_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `is_free_delivery` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `internal_delivery_personnel_share_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT '10% share only for internal-DM delivery (V14-6A)',
 `business_delivery_share_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT '90% residual only for internal-DM delivery; 1A residual preserved',
 `free_delivery_promo_expense_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_trigger_type` VARCHAR(64) NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_promo_rule_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `commission_base_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Populated only for marketplace commission; 2C base rule preserved',
 `commission_rate_percent` DECIMAL(5,2) NOT NULL COMMENT 'Legacy 1.00 default removed; marketplace rule snapshot only (V14-6A)',
 `commission_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Marketplace only; POS/own-store must not inherit legacy commission',
 `gateway_fee_allocated` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `grand_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `confirmation_due_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `confirmed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivered_at` DATETIME(6) NULL COMMENT 'Delivery methods only; POS/pickup completion uses completed_at/fulfilment events',
 `completed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `cancelled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `auto_complete_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'Sales channel',
 `marketplace_participation_id` BIGINT NULL COMMENT 'Marketplace vendor participation where applicable',
 `fulfilment_method` VARCHAR(255) NULL COMMENT 'Counter/pickup/internal delivery/carrier/digital/service',
 `fulfilment_location_id` BIGINT NULL COMMENT 'Fulfilling location (from branch_id)',
 `commission_rule_id` BIGINT NULL COMMENT 'Marketplace commission rule snapshot source',
 `commission_applicability` VARCHAR(255) NOT NULL COMMENT 'APPLICABLE/NOT_APPLICABLE explicit, no silent default',
 `carrier_charge_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carrier charge snapshot provisional',
 `carrier_fee_bearer` DECIMAL(14,2) NULL DEFAULT 0 COMMENT 'Carrier fee bearer provisional',
 `tax_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Business-order tax total provisional',
 `currency_code` CHAR(3) NOT NULL DEFAULT 'BDT' COMMENT 'Initial BDT, extensible',
 `fulfilled_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_shop_orders_1` CHECK (delivery_charge_collected+delivery_waived_amount=delivery_charge_locked),
  CONSTRAINT `chk_shop_orders_2` CHECK (delivery_discount_amount=delivery_waived_amount AND free_delivery_promo_expense_amount=delivery_waived_amount),
  CONSTRAINT `chk_shop_orders_3` CHECK (is_free_delivery=0 OR delivery_charge_collected=0),
  CONSTRAINT `chk_shop_orders_4` CHECK (delivery_trigger_type IS NULL OR delivery_trigger_type IN ('MIN_ORDER_THRESHOLD','COUPON','CAMPAIGN')),
  CONSTRAINT `chk_shop_orders_5` CHECK (delivery_waived_amount=0 OR delivery_trigger_type IS NOT NULL),
  CONSTRAINT `chk_shop_orders_6` CHECK (commission_amount<=commission_base_amount),
  KEY `idx_business_orders_sales_order_id` (`sales_order_id`),
  KEY `idx_business_orders_business_id` (`business_id`),
  KEY `idx_business_orders_location_id` (`location_id`),
  KEY `idx_business_orders_delivery_promo_rule_id` (`delivery_promo_rule_id`),
  KEY `idx_business_orders_channel_id` (`channel_id`),
  KEY `idx_business_orders_marketplace_participation_id` (`marketplace_participation_id`),
  KEY `idx_business_orders_fulfilment_location_id` (`fulfilment_location_id`),
  KEY `idx_business_orders_commission_rule_id` (`commission_rule_id`),
  KEY `idx_business_orders_currency_code` (`currency_code`),
  KEY `idx_business_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_registration_requests` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `request_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `submitted_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reviewed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reviewed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `review_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_business_registration_requests_owner_user_id` (`owner_user_id`),
  KEY `idx_business_registration_requests_business_id` (`business_id`),
  KEY `idx_business_registration_requests_location_id` (`location_id`),
  KEY `idx_business_registration_requests_reviewed_by_user_id` (`reviewed_by_user_id`),
  KEY `idx_business_registration_requests_status` (`status`),
  KEY `idx_business_registration_requests_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_settlements` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `settlement_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `business_owner_user_id` BIGINT NOT NULL COMMENT 'Business owner/payee snapshot provisional',
 `period_start` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_end` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gross_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_deductions` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `net_payable_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING_CONFIRMATION' COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_reference` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_confirmed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `marketplace_participation_id` BIGINT NULL COMMENT 'Nullable; required only for marketplace settlements, NULL for own-online/other platform-custody settlements (Decision 2)',
 `channel_id` BIGINT NULL COMMENT 'Settlement channel scope',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shop_owner_settlements_settlement_reference` (`settlement_reference`),
  UNIQUE KEY `uk_shop_owner_settlements_idempotency_key` (`idempotency_key`),
  KEY `idx_business_settlements_business_id` (`business_id`),
  KEY `idx_business_settlements_location_id` (`location_id`),
  KEY `idx_business_settlements_business_owner_user_id` (`business_owner_user_id`),
  KEY `idx_business_settlements_processed_by_user_id` (`processed_by_user_id`),
  KEY `idx_business_settlements_marketplace_participation_id` (`marketplace_participation_id`),
  KEY `idx_business_settlements_channel_id` (`channel_id`),
  KEY `idx_business_settlements_status` (`status`),
  KEY `idx_business_settlements_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `business_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `from` VARCHAR(255) NULL COMMENT 'Business status audit (split subject)',
 `changed_by` VARCHAR(255) NULL COMMENT 'Business status audit (split subject)',
  PRIMARY KEY (`id`),
  KEY `idx_business_status_history_business_id` (`business_id`),
  KEY `idx_business_status_history_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_business_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `businesses` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Business identity; participation/storefront get their own ids linked to business_id',
 `name` VARCHAR(255) NOT NULL COMMENT 'Legal/display business name; storefront display name separate column',
 `description` TEXT NULL COMMENT 'Business description; storefront description separate',
 `logo_url` VARCHAR(255) NULL COMMENT 'Business logo; storefront branding separate',
 `approval_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Business approval; marketplace participation approval separate',
 `business_status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Business status; storefront/participation status separate',
 `approved_by_user_id` BIGINT NULL COMMENT 'Business approver',
 `approved_at` DATETIME(6) NULL COMMENT 'Business approval time',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `jurisdiction_id` BIGINT NULL COMMENT 'Tenant/business (split from shops)',
 `currency_code` CHAR(3) NOT NULL DEFAULT 'BDT' COMMENT 'Tenant/business (split from shops)',
 `approved_by` VARCHAR(255) NULL COMMENT 'Tenant/business (split from shops)',
 `deleted_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  KEY `idx_businesses_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_businesses_jurisdiction_id` (`jurisdiction_id`),
  KEY `idx_businesses_currency_code` (`currency_code`),
  KEY `idx_businesses_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carrier_cod_remittance_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Collections in carrier remittance',
 `remittance_id` BIGINT NULL COMMENT 'Collections in carrier remittance',
 `cod_cash_collection_id` BIGINT NULL COMMENT 'Collections in carrier remittance',
 `expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Collections in carrier remittance',
 `remitted_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Collections in carrier remittance',
 `shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Collections in carrier remittance',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_carrier_cod_remittance_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carrier_cod_remittances` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carrier COD remittance batches',
 `carrier_id` BIGINT NULL COMMENT 'Carrier COD remittance batches',
 `remittance_reference` VARCHAR(255) NULL COMMENT 'Carrier COD remittance batches',
 `expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carrier COD remittance batches',
 `remitted_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carrier COD remittance batches',
 `shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carrier COD remittance batches',
 `status` VARCHAR(64) NULL COMMENT 'Carrier COD remittance batches',
 `remitted_at` DATETIME(6) NULL COMMENT 'Carrier COD remittance batches',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_carrier_cod_remittances_carrier_id` (`carrier_id`),
  KEY `idx_carrier_cod_remittances_status` (`status`),
  KEY `idx_carrier_cod_remittances_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carrier_services` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carrier service levels/coverage/COD support',
 `carrier_id` BIGINT NULL COMMENT 'Carrier service levels/coverage/COD support',
 `name` VARCHAR(255) NULL COMMENT 'Carrier service levels/coverage/COD support',
 `supports_cod` VARCHAR(255) NULL COMMENT 'Carrier service levels/coverage/COD support',
 `status` VARCHAR(64) NULL COMMENT 'Carrier service levels/coverage/COD support',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_carrier_services_carrier_id` (`carrier_id`),
  KEY `idx_carrier_services_status` (`status`),
  KEY `idx_carrier_services_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carriers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Courier/3PL parties',
 `name` VARCHAR(255) NULL COMMENT 'Courier/3PL parties',
 `code` VARCHAR(64) NULL COMMENT 'Courier/3PL parties',
 `status` VARCHAR(64) NULL COMMENT 'Courier/3PL parties',
 `settlement_account_id` BIGINT NULL COMMENT 'Courier/3PL parties',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_carriers_settlement_account_id` (`settlement_account_id`),
  KEY `idx_carriers_status` (`status`),
  KEY `idx_carriers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cart_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cart_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_price_snapshot` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_items_1` (`cart_id`, `variant_id`, `location_id`),
  KEY `idx_cart_items_cart_id` (`cart_id`),
  KEY `idx_cart_items_variant_id` (`variant_id`),
  KEY `idx_cart_items_location_id` (`location_id`),
  KEY `idx_cart_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_carts_user_id` (`user_id`),
  KEY `idx_carts_status` (`status`),
  KEY `idx_carts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cash_counts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Opening/closing/blind cash counts',
 `pos_session_id` BIGINT NULL COMMENT 'Opening/closing/blind cash counts',
 `drawer_id` BIGINT NULL COMMENT 'Opening/closing/blind cash counts',
 `count_type` VARCHAR(255) NULL COMMENT 'Opening/closing/blind cash counts',
 `expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Opening/closing/blind cash counts',
 `counted_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Opening/closing/blind cash counts',
 `variance` VARCHAR(255) NULL COMMENT 'Opening/closing/blind cash counts',
 `counted_by` VARCHAR(255) NULL COMMENT 'Opening/closing/blind cash counts',
 `counted_at` DATETIME(6) NULL COMMENT 'Opening/closing/blind cash counts',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_cash_counts_pos_session_id` (`pos_session_id`),
  KEY `idx_cash_counts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cash_custody_points` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Named cash custody points',
 `point_type` VARCHAR(255) NULL COMMENT 'Named cash custody points',
 `business_id` BIGINT NULL COMMENT 'Named cash custody points',
 `location_id` BIGINT NULL COMMENT 'Named cash custody points',
 `carrier_id` BIGINT NULL COMMENT 'Named cash custody points',
 `name` VARCHAR(255) NULL COMMENT 'Named cash custody points',
 `status` VARCHAR(64) NULL COMMENT 'Named cash custody points',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_cash_custody_points_business_id` (`business_id`),
  KEY `idx_cash_custody_points_location_id` (`location_id`),
  KEY `idx_cash_custody_points_carrier_id` (`carrier_id`),
  KEY `idx_cash_custody_points_status` (`status`),
  KEY `idx_cash_custody_points_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cash_drawer_movements` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Drawer cash in/out movements',
 `drawer_id` BIGINT NULL COMMENT 'Drawer cash in/out movements',
 `pos_session_id` BIGINT NULL COMMENT 'Drawer cash in/out movements',
 `movement_type` VARCHAR(255) NULL COMMENT 'Drawer cash in/out movements',
 `amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Drawer cash in/out movements',
 `reference_type` VARCHAR(255) NULL COMMENT 'Drawer cash in/out movements',
 `reference_id` BIGINT NULL COMMENT 'Drawer cash in/out movements',
 `actor_user_id` BIGINT NULL COMMENT 'Drawer cash in/out movements',
 `occurred_at` DATETIME(6) NULL COMMENT 'Drawer cash in/out movements',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_cash_drawer_movements_pos_session_id` (`pos_session_id`),
  KEY `idx_cash_drawer_movements_actor_user_id` (`actor_user_id`),
  KEY `idx_cash_drawer_movements_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cash_drawers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Physical cash drawer',
 `location_id` BIGINT NULL COMMENT 'Physical cash drawer',
 `terminal_id` BIGINT NULL COMMENT 'Physical cash drawer',
 `code` VARCHAR(64) NULL COMMENT 'Physical cash drawer',
 `status` VARCHAR(64) NULL COMMENT 'Physical cash drawer',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_cash_drawers_location_id` (`location_id`),
  KEY `idx_cash_drawers_status` (`status`),
  KEY `idx_cash_drawers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `category_attribute_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Attributes applicable to category',
 `category_id` BIGINT NULL COMMENT 'Attributes applicable to category',
 `attribute_definition_id` BIGINT NULL COMMENT 'Attributes applicable to category',
 `is_required` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Attributes applicable to category',
 `is_variant_defining` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Attributes applicable to category',
 `inheritance_rule` VARCHAR(255) NULL COMMENT 'Attributes applicable to category',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_category_attribute_assignments_category_id` (`category_id`),
  KEY `idx_category_attribute_assignments_attribute_definition_id` (`attribute_definition_id`),
  KEY `idx_category_attribute_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `category_compliance_rules` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `category_id` BIGINT NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `jurisdiction_id` BIGINT NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `restriction_type` VARCHAR(255) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `licence_type` VARCHAR(255) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `minimum_age` VARCHAR(255) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `channel_scope` VARCHAR(255) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `effective_from` DATETIME(6) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `effective_to` DATETIME(6) NULL COMMENT 'Prohibited/restricted/licence/age/channel rules as configuration',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_category_compliance_rules_category_id` (`category_id`),
  KEY `idx_category_compliance_rules_jurisdiction_id` (`jurisdiction_id`),
  KEY `idx_category_compliance_rules_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `channel_product_listings` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `variant_id` BIGINT NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `channel_id` BIGINT NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `location_id` BIGINT NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `storefront_id` BIGINT NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `price_list_id` BIGINT NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `status` VARCHAR(64) NULL COMMENT 'Variant assortment/visibility per channel/location/storefront',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_channel_product_listings_variant_id` (`variant_id`),
  KEY `idx_channel_product_listings_channel_id` (`channel_id`),
  KEY `idx_channel_product_listings_location_id` (`location_id`),
  KEY `idx_channel_product_listings_storefront_id` (`storefront_id`),
  KEY `idx_channel_product_listings_price_list_id` (`price_list_id`),
  KEY `idx_channel_product_listings_status` (`status`),
  KEY `idx_channel_product_listings_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_cash_collections` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `collection_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Internal-DM COD collector; carrier COD separate path',
 `expected_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `collected_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `collected_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'COLLECTED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `discrepancy_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `expected_handover_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `field_deduction_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cod_cash_collections_collection_reference` (`collection_reference`),
  UNIQUE KEY `uk_cod_cash_collections_idempotency_key` (`idempotency_key`),
  CONSTRAINT `chk_cod_cash_collections_1` CHECK (field_deduction_amount=0),
  CONSTRAINT `chk_cod_cash_collections_2` CHECK (expected_handover_amount=collected_amount),
  CONSTRAINT `chk_cod_cash_collections_3` CHECK (shortage_amount=GREATEST(expected_amount-collected_amount,0)),
  KEY `idx_cod_cash_collections_business_order_id` (`business_order_id`),
  KEY `idx_cod_cash_collections_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_cod_cash_collections_status` (`status`),
  KEY `idx_cod_cash_collections_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_cash_custody` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_cash_collection_id` BIGINT NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `current_holder_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `current_holder_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'HELD' COMMENT 'Carried forward; see entity note for scope generalisation',
 `last_handover_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cod_cash_custody_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_cash_custody_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_cash_custody_last_handover_id` (`last_handover_id`),
  KEY `idx_cod_cash_custody_status` (`status`),
  KEY `idx_cod_cash_custody_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_cash_custody_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_cash_collection_id` BIGINT NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `from_holder_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `from_holder_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_holder_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_holder_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `occurred_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_cod_cash_custody_history_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_cash_custody_history_actor_user_id` (`actor_user_id`),
  KEY `idx_cod_cash_custody_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_cash_handovers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_cash_collection_id` BIGINT NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `from_holder_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `from_holder_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_holder_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_holder_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING_CONFIRMATION' COMMENT 'Carried forward; see entity note for scope generalisation',
 `handed_over_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `receiver_confirmed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `receiver_confirmed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `collection_point_location_id` BIGINT NULL COMMENT 'Custody collection point is a location',
 `receiver_role` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_cod_cash_handovers_1` CHECK (from_holder_type IN ('DELIVERY_MAN','SHOP_OWNER','ADMIN')),
  CONSTRAINT `chk_cod_cash_handovers_2` CHECK (to_holder_type IN ('DELIVERY_MAN','SHOP_OWNER','ADMIN','PLATFORM_CUSTODY')),
  KEY `idx_cod_cash_handovers_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_cash_handovers_receiver_confirmed_by_user_id` (`receiver_confirmed_by_user_id`),
  KEY `idx_cod_cash_handovers_collection_point_location_id` (`collection_point_location_id`),
  KEY `idx_cod_cash_handovers_status` (`status`),
  KEY `idx_cod_cash_handovers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_reconciliation_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_reconciliation_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_cash_collection_id` BIGINT NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `expected_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `collected_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `handed_over_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cod_reconciliation_items_collection` (`cod_cash_collection_id`),
  KEY `idx_cod_reconciliation_items_cod_reconciliation_id` (`cod_reconciliation_id`),
  KEY `idx_cod_reconciliation_items_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_reconciliation_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_reconciliations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `reconciliation_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `collection_point_location_id` BIGINT NOT NULL COMMENT 'Custody collection point is a location',
 `delivery_personnel_user_id` BIGINT NULL COMMENT 'Delivery personnel terminology',
 `expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `collected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `handed_over_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `deposited_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `status` VARCHAR(64) NOT NULL DEFAULT 'OPEN' COMMENT 'Carried forward; see entity note for scope generalisation',
 `performed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reconciled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cod_reconciliations_reference` (`reconciliation_reference`),
  CONSTRAINT `chk_cod_reconciliations_1` CHECK (shortage_amount=GREATEST(expected_amount-handed_over_amount,0)),
  KEY `idx_cod_reconciliations_collection_point_location_id` (`collection_point_location_id`),
  KEY `idx_cod_reconciliations_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_cod_reconciliations_performed_by_user_id` (`performed_by_user_id`),
  KEY `idx_cod_reconciliations_status` (`status`),
  KEY `idx_cod_reconciliations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cod_shortage_liabilities` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_cash_collection_id` BIGINT NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `liability_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `recovered_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'OPEN' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cod_shortage_liabilities_collection` (`cod_cash_collection_id`),
  CONSTRAINT `chk_cod_shortage_liabilities_1` CHECK (recovered_amount<=liability_amount),
  KEY `idx_cod_shortage_liabilities_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_cod_shortage_liabilities_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_cod_shortage_liabilities_status` (`status`),
  KEY `idx_cod_shortage_liabilities_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `commission_rules` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Marketplace commission rule scope/effective dating',
 `participation_id` BIGINT NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `category_id` BIGINT NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `channel_id` BIGINT NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `rate_percent` DECIMAL(7,4) NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `effective_from` DATETIME(6) NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `effective_to` DATETIME(6) NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `status` VARCHAR(64) NULL COMMENT 'Marketplace commission rule scope/effective dating',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_commission_rules_participation_id` (`participation_id`),
  KEY `idx_commission_rules_category_id` (`category_id`),
  KEY `idx_commission_rules_channel_id` (`channel_id`),
  KEY `idx_commission_rules_status` (`status`),
  KEY `idx_commission_rules_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `complaint_replies` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `complaint_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sender_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `message` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sent_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_complaint_replies_complaint_id` (`complaint_id`),
  KEY `idx_complaint_replies_sender_user_id` (`sender_user_id`),
  KEY `idx_complaint_replies_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `complaints` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `complaint_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `customer_id` BIGINT NOT NULL COMMENT 'Customer vs login-user identity unresolved',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `business_order_id` BIGINT NULL COMMENT 'Business-order core; finance references preserved',
 `delivery_personnel_user_id` BIGINT NULL COMMENT 'Delivery personnel terminology',
 `category` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'OPEN' COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_to_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `resolution` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `resolved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_complaints_complaint_number` (`complaint_number`),
  KEY `idx_complaints_customer_id` (`customer_id`),
  KEY `idx_complaints_business_id` (`business_id`),
  KEY `idx_complaints_business_order_id` (`business_order_id`),
  KEY `idx_complaints_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_complaints_assigned_to_user_id` (`assigned_to_user_id`),
  KEY `idx_complaints_status` (`status`),
  KEY `idx_complaints_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `coupon_redemptions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `customer_id` BIGINT NOT NULL COMMENT 'Customer vs login-user identity unresolved',
 `sales_order_id` BIGINT NULL COMMENT 'Sales-order core',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `discount_amount_applied` DECIMAL(14,2) NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `funding_bearer_snapshot` VARCHAR(64) NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `commission_base_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `platform_funding_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `owner_funding_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `redeemed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'APPLIED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_coupon_redemptions_1` (`business_order_id`),
  CONSTRAINT `chk_coupon_redemptions_1` CHECK (funding_bearer_snapshot IN ('OWNER','PLATFORM')),
  CONSTRAINT `chk_coupon_redemptions_2` CHECK (platform_funding_amount+owner_funding_amount=discount_amount_applied),
  CONSTRAINT `chk_coupon_redemptions_3` CHECK ((funding_bearer_snapshot='PLATFORM' AND owner_funding_amount=0) OR (funding_bearer_snapshot='OWNER' AND platform_funding_amount=0)),
  KEY `idx_coupon_redemptions_coupon_id` (`coupon_id`),
  KEY `idx_coupon_redemptions_customer_id` (`customer_id`),
  KEY `idx_coupon_redemptions_sales_order_id` (`sales_order_id`),
  KEY `idx_coupon_redemptions_business_order_id` (`business_order_id`),
  KEY `idx_coupon_redemptions_status` (`status`),
  KEY `idx_coupon_redemptions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `coupon_reversals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_redemption_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversal_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_coupon_reversals_idempotency_key` (`idempotency_key`),
  KEY `idx_coupon_reversals_coupon_redemption_id` (`coupon_redemption_id`),
  KEY `idx_coupon_reversals_refund_id` (`refund_id`),
  KEY `idx_coupon_reversals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `coupon_scopes` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `scope_type` VARCHAR(64) NOT NULL COMMENT 'Enum value SHOP maps to BUSINESS; LOCATION/CHANNEL/STOREFRONT candidates',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `category_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_coupon_scopes_1` CHECK (scope_type IN ('BUSINESS','CATEGORY','PRODUCT','VARIANT','ALL')),
  KEY `idx_coupon_scopes_coupon_id` (`coupon_id`),
  KEY `idx_coupon_scopes_business_id` (`business_id`),
  KEY `idx_coupon_scopes_category_id` (`category_id`),
  KEY `idx_coupon_scopes_product_id` (`product_id`),
  KEY `idx_coupon_scopes_variant_id` (`variant_id`),
  KEY `idx_coupon_scopes_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `coupons` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `coupon_type` VARCHAR(64) NOT NULL COMMENT 'Enum value SHOP maps to BUSINESS; PLATFORM retained',
 `discount_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discount_value` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `max_discount_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `minimum_order_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `usage_limit` INT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `per_customer_limit` INT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `used_count` INT NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `valid_from` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `valid_to` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `funding_bearer` VARCHAR(64) NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'Coupon channel scope provisional',
 `location_id` BIGINT NULL COMMENT 'Coupon location scope provisional',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_coupons_owner_code` (`owner_business_id`, `code`),
  CONSTRAINT `chk_coupons_1` CHECK (coupon_type IN ('PLATFORM','BUSINESS')),
  CONSTRAINT `chk_coupons_2` CHECK (discount_type IN ('PERCENT','FIXED','FREE_DELIVERY')),
  CONSTRAINT `chk_coupons_3` CHECK (funding_bearer IN ('OWNER','PLATFORM')),
  KEY `idx_coupons_created_by_user_id` (`created_by_user_id`),
  KEY `idx_coupons_owner_business_id` (`owner_business_id`),
  KEY `idx_coupons_channel_id` (`channel_id`),
  KEY `idx_coupons_location_id` (`location_id`),
  KEY `idx_coupons_status` (`status`),
  KEY `idx_coupons_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `currencies` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Configured currency scope; BDT initial, extensible',
 `code` CHAR(3) NULL COMMENT 'Configured currency scope; BDT initial, extensible',
 `name` VARCHAR(255) NULL COMMENT 'Configured currency scope; BDT initial, extensible',
 `minor_unit` VARCHAR(255) NULL COMMENT 'Configured currency scope; BDT initial, extensible',
 `status` VARCHAR(64) NULL COMMENT 'Configured currency scope; BDT initial, extensible',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_currencies_code` (`code`),
  KEY `idx_currencies_status` (`status`),
  KEY `idx_currencies_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `customer_addresses` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `label` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `recipient_name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `mobile` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `area_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `address_line` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `landmark` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_default` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `latitude` DECIMAL(10,7) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `longitude` DECIMAL(10,7) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_customer_addresses_user_id` (`user_id`),
  KEY `idx_customer_addresses_area_id` (`area_id`),
  KEY `idx_customer_addresses_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `customers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Customer profile separate from login user (provisional)',
 `user_id` BIGINT NULL COMMENT 'Customer profile separate from login user (provisional)',
 `name` VARCHAR(255) NULL COMMENT 'Customer profile separate from login user (provisional)',
 `mobile` VARCHAR(255) NULL COMMENT 'Customer profile separate from login user (provisional)',
 `email` VARCHAR(255) NULL COMMENT 'Customer profile separate from login user (provisional)',
 `customer_type` VARCHAR(255) NULL COMMENT 'Customer profile separate from login user (provisional)',
 `status` VARCHAR(64) NULL COMMENT 'Customer profile separate from login user (provisional)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
 `deleted_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  KEY `idx_customers_user_id` (`user_id`),
  KEY `idx_customers_status` (`status`),
  KEY `idx_customers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_availability_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_delivery_personnel_availability_history_delivery_personnel_u` (`delivery_personnel_user_id`),
  KEY `idx_delivery_personnel_availability_history_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_delivery_personnel_availability_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_documents` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `document_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `document_number` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expiry_date` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `verification_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `verified_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `verified_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_delivery_personnel_documents_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_delivery_personnel_documents_verified_by_user_id` (`verified_by_user_id`),
  KEY `idx_delivery_personnel_documents_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_location_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `assigned_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_delivery_man_branch_assignments_1` (`delivery_personnel_user_id`, `location_id`, `assigned_at`),
  KEY `idx_delivery_personnel_location_assignments_delivery_personnel_u` (`delivery_personnel_user_id`),
  KEY `idx_delivery_personnel_location_assignments_location_id` (`location_id`),
  KEY `idx_delivery_personnel_location_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_profiles` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `employee_code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `present_address` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `permanent_address` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `nid_number` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `driving_license_number` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `license_expiry_date` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `vehicle_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `vehicle_registration` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `emergency_contact_name` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `emergency_contact_mobile` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `joining_date` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `account_status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `availability_status` VARCHAR(64) NOT NULL DEFAULT 'OFFLINE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `verified_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `verified_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_delivery_man_profiles_employee_code` (`employee_code`),
  UNIQUE KEY `uk_delivery_man_profiles_user_id` (`user_id`),
  KEY `idx_delivery_personnel_profiles_user_id` (`user_id`),
  KEY `idx_delivery_personnel_profiles_verified_by_user_id` (`verified_by_user_id`),
  KEY `idx_delivery_personnel_profiles_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_service_zones` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `service_zone_id` BIGINT NOT NULL COMMENT 'Area coverage generalises to service zone (BD areas mapped as zones)',
 `is_primary` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_delivery_man_service_areas_1` (`delivery_personnel_user_id`, `service_zone_id`, `assigned_at`),
  KEY `idx_delivery_personnel_service_zones_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_delivery_personnel_service_zones_service_zone_id` (`service_zone_id`),
  KEY `idx_delivery_personnel_service_zones_assigned_by_user_id` (`assigned_by_user_id`),
  KEY `idx_delivery_personnel_service_zones_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_personnel_settlements` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `settlement_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NOT NULL COMMENT 'Delivery personnel terminology',
 `period_start` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_end` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gross_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_deductions` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `net_payable_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_reference` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_confirmed_at` DATETIME(6) NULL COMMENT 'Delivery personnel terminology; finance semantics preserved',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_delivery_man_settlements_settlement_reference` (`settlement_reference`),
  UNIQUE KEY `uk_delivery_man_settlements_idempotency_key` (`idempotency_key`),
  KEY `idx_delivery_personnel_settlements_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_delivery_personnel_settlements_processed_by_user_id` (`processed_by_user_id`),
  KEY `idx_delivery_personnel_settlements_status` (`status`),
  KEY `idx_delivery_personnel_settlements_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_promo_rules` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `trigger_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `min_order_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `campaign_code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discount_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discount_value` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `max_waived_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `valid_from` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `valid_to` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'Promo channel scope',
 `fulfilment_method` VARCHAR(255) NULL COMMENT 'Promo method scope',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_delivery_promo_rules_1` CHECK (trigger_type IN ('MIN_ORDER_THRESHOLD','COUPON','CAMPAIGN')),
  CONSTRAINT `chk_delivery_promo_rules_2` CHECK (discount_type IN ('FULL','PERCENT','FIXED')),
  CONSTRAINT `chk_delivery_promo_rules_3` CHECK (trigger_type<>'MIN_ORDER_THRESHOLD' OR min_order_amount IS NOT NULL),
  CONSTRAINT `chk_delivery_promo_rules_4` CHECK (trigger_type<>'COUPON' OR coupon_id IS NOT NULL),
  CONSTRAINT `chk_delivery_promo_rules_5` CHECK (trigger_type<>'CAMPAIGN' OR campaign_code IS NOT NULL),
  KEY `idx_delivery_promo_rules_business_id` (`business_id`),
  KEY `idx_delivery_promo_rules_location_id` (`location_id`),
  KEY `idx_delivery_promo_rules_coupon_id` (`coupon_id`),
  KEY `idx_delivery_promo_rules_created_by_user_id` (`created_by_user_id`),
  KEY `idx_delivery_promo_rules_channel_id` (`channel_id`),
  KEY `idx_delivery_promo_rules_status` (`status`),
  KEY `idx_delivery_promo_rules_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `delivery_rate_rules` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `service_zone_id` BIGINT NOT NULL COMMENT 'Area coverage generalises to service zone (BD areas mapped as zones)',
 `charge_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `free_delivery_min_subtotal` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discounted_charge_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_from` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_to` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_delivery_charges_1` (`location_id`, `service_zone_id`, `effective_from`),
  KEY `idx_delivery_rate_rules_location_id` (`location_id`),
  KEY `idx_delivery_rate_rules_service_zone_id` (`service_zone_id`),
  KEY `idx_delivery_rate_rules_created_by_user_id` (`created_by_user_id`),
  KEY `idx_delivery_rate_rules_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `digital_entitlements` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Customer digital entitlement from order item',
 `order_item_id` BIGINT NULL COMMENT 'Customer digital entitlement from order item',
 `customer_id` BIGINT NULL COMMENT 'Customer digital entitlement from order item',
 `asset_id` BIGINT NULL COMMENT 'Customer digital entitlement from order item',
 `licence_key_ref` VARCHAR(255) NULL COMMENT 'Customer digital entitlement from order item',
 `status` VARCHAR(64) NULL COMMENT 'Customer digital entitlement from order item',
 `delivered_at` DATETIME(6) NULL COMMENT 'Customer digital entitlement from order item',
 `expires_at` DATETIME(6) NULL COMMENT 'Customer digital entitlement from order item',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_digital_entitlements_order_item_id` (`order_item_id`),
  KEY `idx_digital_entitlements_customer_id` (`customer_id`),
  KEY `idx_digital_entitlements_status` (`status`),
  KEY `idx_digital_entitlements_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `digital_product_assets` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Digital file/licence asset definition',
 `variant_id` BIGINT NULL COMMENT 'Digital file/licence asset definition',
 `asset_type` VARCHAR(255) NULL COMMENT 'Digital file/licence asset definition',
 `file_url` VARCHAR(512) NULL COMMENT 'Digital file/licence asset definition',
 `licence_terms_ref` VARCHAR(255) NULL COMMENT 'Digital file/licence asset definition',
 `status` VARCHAR(64) NULL COMMENT 'Digital file/licence asset definition',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_digital_product_assets_variant_id` (`variant_id`),
  KEY `idx_digital_product_assets_status` (`status`),
  KEY `idx_digital_product_assets_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `districts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `division_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name_bn` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_districts_code` (`code`),
  UNIQUE KEY `uk_districts_1` (`division_id`, `name`),
  KEY `idx_districts_division_id` (`division_id`),
  KEY `idx_districts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `divisions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name_bn` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_divisions_code` (`code`),
  UNIQUE KEY `uk_divisions_1` (`name`),
  KEY `idx_divisions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `employee_invitations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT,
 `business_id` BIGINT NOT NULL,
 `invited_by_user_id` BIGINT NOT NULL,
 `invite_email` VARCHAR(255) NULL,
 `invite_mobile` VARCHAR(64) NULL,
 `role_id` BIGINT NOT NULL,
 `location_id` BIGINT NULL,
 `token_hash` VARCHAR(255) NOT NULL,
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING',
 `expires_at` DATETIME(6) NOT NULL,
 `accepted_by_user_id` BIGINT NULL,
 `accepted_at` DATETIME(6) NULL,
 `revoked_at` DATETIME(6) NULL,
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 `version` INT NOT NULL DEFAULT 0,
 `revoked_by_user_id` BIGINT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_employee_invitations_token` (`token_hash`),
  CONSTRAINT `chk_employee_invitations_status` CHECK (status IN ('PENDING','ACCEPTED','REVOKED','EXPIRED')),
  CONSTRAINT `chk_employee_invitations_contact` CHECK (invite_email IS NOT NULL OR invite_mobile IS NOT NULL),
  KEY `idx_employee_invitations_business_id` (`business_id`),
  KEY `idx_employee_invitations_invited_by_user_id` (`invited_by_user_id`),
  KEY `idx_employee_invitations_role_id` (`role_id`),
  KEY `idx_employee_invitations_location_id` (`location_id`),
  KEY `idx_employee_invitations_accepted_by_user_id` (`accepted_by_user_id`),
  KEY `idx_employee_invitations_status` (`status`),
  KEY `idx_employee_invitations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `employees` (
 `id` BIGINT NOT NULL AUTO_INCREMENT,
 `business_id` BIGINT NOT NULL,
 `user_id` BIGINT NOT NULL,
 `membership_id` BIGINT NOT NULL,
 `employee_code` VARCHAR(64) NOT NULL,
 `designation` VARCHAR(128) NULL,
 `department` VARCHAR(128) NULL,
 `employment_type` VARCHAR(64) NOT NULL DEFAULT 'FULL_TIME',
 `employment_status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE',
 `joining_date` DATE NULL,
 `termination_date` DATE NULL,
 `termination_reason` TEXT NULL,
 `emergency_contact_name` VARCHAR(255) NULL,
 `emergency_contact_phone` VARCHAR(64) NULL,
 `primary_location_id` BIGINT NULL,
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 `version` INT NOT NULL DEFAULT 0,
 `notes` TEXT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_employees_business_code` (`business_id`, `employee_code`),
  UNIQUE KEY `uk_employees_business_user` (`business_id`, `user_id`),
  UNIQUE KEY `uk_employees_id_business` (`id`, `business_id`),
  UNIQUE KEY `uk_employees_id_business_user` (`id`, `business_id`, `user_id`),
  CONSTRAINT `chk_employees_status` CHECK (employment_status IN ('INVITED','ACTIVE','ON_LEAVE','SUSPENDED','RESIGNED','TERMINATED')),
  KEY `idx_employees_business_id` (`business_id`),
  KEY `idx_employees_user_id` (`user_id`),
  KEY `idx_employees_membership_id` (`membership_id`),
  KEY `idx_employees_primary_location_id` (`primary_location_id`),
  KEY `idx_employees_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `exchange_requests` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `new_variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `price_difference` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `difference_direction` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `settled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_exchange_requests_return_request_id` (`return_request_id`),
  KEY `idx_exchange_requests_new_variant_id` (`new_variant_id`),
  KEY `idx_exchange_requests_status` (`status`),
  KEY `idx_exchange_requests_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `financial_reconciliations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `period_start` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_end` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'DRAFT' COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_sales` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_refunds` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_platform_commission` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_delivery_charge_allocated` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_promotional_expense` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_supplier_purchases` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_operating_expenses` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_inventory_loss` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_business_settlements` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Reconciliation dimension renamed',
 `total_delivery_personnel_earnings` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Reconciliation dimension renamed',
 `total_cod_collection` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_collected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_handed_over_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_deposited_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cod_shortage_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `discrepancy_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `performed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reconciled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'Channel dimension',
 `pos_terminal_id` BIGINT NULL COMMENT 'Terminal dimension',
 `carrier_id` BIGINT NULL COMMENT 'Carrier dimension',
 `payment_method_id` BIGINT NULL COMMENT 'Payment-method dimension',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_financial_reconciliations_1` (`business_id`, `location_id`, `period_start`, `period_end`),
  KEY `idx_financial_reconciliations_business_id` (`business_id`),
  KEY `idx_financial_reconciliations_location_id` (`location_id`),
  KEY `idx_financial_reconciliations_performed_by_user_id` (`performed_by_user_id`),
  KEY `idx_financial_reconciliations_channel_id` (`channel_id`),
  KEY `idx_financial_reconciliations_pos_terminal_id` (`pos_terminal_id`),
  KEY `idx_financial_reconciliations_carrier_id` (`carrier_id`),
  KEY `idx_financial_reconciliations_payment_method_id` (`payment_method_id`),
  KEY `idx_financial_reconciliations_status` (`status`),
  KEY `idx_financial_reconciliations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fulfilment_assignment_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_assignment_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `from_dm_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_dm_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_fulfilment_assignment_history_delivery_assignment_id` (`delivery_assignment_id`),
  KEY `idx_fulfilment_assignment_history_from_dm_user_id` (`from_dm_user_id`),
  KEY `idx_fulfilment_assignment_history_to_dm_user_id` (`to_dm_user_id`),
  KEY `idx_fulfilment_assignment_history_actor_user_id` (`actor_user_id`),
  KEY `idx_fulfilment_assignment_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fulfilment_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `delivery_personnel_user_id` BIGINT NULL COMMENT 'Nullable: carrier/pickup fulfilment has no internal delivery person',
 `assigned_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ASSIGNED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `picked_up_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `out_for_delivery_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivered_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `failed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `failure_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `proof_photo_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `receiver_name` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `otp_verified` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `fulfilment_id` BIGINT NULL COMMENT 'Parent fulfilment',
 `shipment_id` BIGINT NULL COMMENT 'Carrier/internal shipment',
 `actor_type` VARCHAR(255) NULL COMMENT 'delivery_personnel/carrier/pickup_counter',
  PRIMARY KEY (`id`),
  KEY `idx_fulfilment_assignments_business_order_id` (`business_order_id`),
  KEY `idx_fulfilment_assignments_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_fulfilment_assignments_assigned_by_user_id` (`assigned_by_user_id`),
  KEY `idx_fulfilment_assignments_fulfilment_id` (`fulfilment_id`),
  KEY `idx_fulfilment_assignments_shipment_id` (`shipment_id`),
  KEY `idx_fulfilment_assignments_status` (`status`),
  KEY `idx_fulfilment_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fulfilments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Fulfilment of business order by method/location',
 `business_order_id` BIGINT NULL COMMENT 'Fulfilment of business order by method/location',
 `fulfilment_method` VARCHAR(255) NULL COMMENT 'Fulfilment of business order by method/location',
 `location_id` BIGINT NULL COMMENT 'Fulfilment of business order by method/location',
 `status` VARCHAR(64) NULL COMMENT 'Fulfilment of business order by method/location',
 `ready_at` DATETIME(6) NULL COMMENT 'Fulfilment of business order by method/location',
 `completed_at` DATETIME(6) NULL COMMENT 'Fulfilment of business order by method/location',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_fulfilments_business_order_id` (`business_order_id`),
  KEY `idx_fulfilments_location_id` (`location_id`),
  KEY `idx_fulfilments_status` (`status`),
  KEY `idx_fulfilments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `gateway_fee_refunds` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sale_payment_id` BIGINT NULL COMMENT 'Parent renamed payment_transactions -> sale_payments; FK column renamed for consistency, reference semantics unchanged (Finding B)',
 `gateway_fee_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gateway_returned_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `customer_refunded_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `platform_expense_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_gateway_fee_refunds_refund_id` (`refund_id`),
  KEY `idx_gateway_fee_refunds_sale_payment_id` (`sale_payment_id`),
  KEY `idx_gateway_fee_refunds_status` (`status`),
  KEY `idx_gateway_fee_refunds_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `goods_receipt_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `goods_receipt_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_received` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_purchase_price` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `allocated_acquisition_cost` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `landed_unit_cost` DECIMAL(14,4) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_number` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expiry_at` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_goods_receipt_items_goods_receipt_id` (`goods_receipt_id`),
  KEY `idx_goods_receipt_items_variant_id` (`variant_id`),
  KEY `idx_goods_receipt_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `goods_receipts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `purchase_order_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `grn_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `received_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'RECEIVED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `received_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_goods_receipts_grn_number` (`grn_number`),
  KEY `idx_goods_receipts_business_id` (`business_id`),
  KEY `idx_goods_receipts_location_id` (`location_id`),
  KEY `idx_goods_receipts_supplier_id` (`supplier_id`),
  KEY `idx_goods_receipts_purchase_order_id` (`purchase_order_id`),
  KEY `idx_goods_receipts_received_by_user_id` (`received_by_user_id`),
  KEY `idx_goods_receipts_status` (`status`),
  KEY `idx_goods_receipts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `held_sales` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Parked POS basket (optional)',
 `terminal_id` BIGINT NULL COMMENT 'Parked POS basket (optional)',
 `pos_session_id` BIGINT NULL COMMENT 'Parked POS basket (optional)',
 `payload` TEXT NULL COMMENT 'Parked POS basket (optional)',
 `status` VARCHAR(64) NULL COMMENT 'Parked POS basket (optional)',
 `expires_at` DATETIME(6) NULL COMMENT 'Parked POS basket (optional)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_held_sales_pos_session_id` (`pos_session_id`),
  KEY `idx_held_sales_status` (`status`),
  KEY `idx_held_sales_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventory_locations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Bins/zones inside location (optional)',
 `location_id` BIGINT NULL COMMENT 'Bins/zones inside location (optional)',
 `code` VARCHAR(64) NULL COMMENT 'Bins/zones inside location (optional)',
 `name` VARCHAR(255) NULL COMMENT 'Bins/zones inside location (optional)',
 `status` VARCHAR(64) NULL COMMENT 'Bins/zones inside location (optional)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_inventory_locations_location_id` (`location_id`),
  KEY `idx_inventory_locations_status` (`status`),
  KEY `idx_inventory_locations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventory_movements` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `movement_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_delta` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_cost_snapshot` DECIMAL(14,4) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reference_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reference_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `occurred_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `from_location_id` BIGINT NULL COMMENT 'Transfer/source location',
 `to_location_id` BIGINT NULL COMMENT 'Transfer/destination location',
 `serialised_unit_id` BIGINT NULL COMMENT 'Serial unit movement',
 `channel_id` BIGINT NULL COMMENT 'Channel source of movement',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_inventory_movements_1` CHECK (movement_type IN ('PURCHASE_IN','SALE_OUT','RETURN_IN','SUPPLIER_RETURN_OUT','ADJUSTMENT','LOSS','RESERVATION','RELEASE','TRANSFER_IN','TRANSFER_OUT')),
  KEY `idx_inventory_movements_location_id` (`location_id`),
  KEY `idx_inventory_movements_variant_id` (`variant_id`),
  KEY `idx_inventory_movements_batch_id` (`batch_id`),
  KEY `idx_inventory_movements_created_by_user_id` (`created_by_user_id`),
  KEY `idx_inventory_movements_from_location_id` (`from_location_id`),
  KEY `idx_inventory_movements_to_location_id` (`to_location_id`),
  KEY `idx_inventory_movements_serialised_unit_id` (`serialised_unit_id`),
  KEY `idx_inventory_movements_channel_id` (`channel_id`),
  KEY `idx_inventory_movements_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventory_valuation_snapshots` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `period_start` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_end` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_value` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `snapshot_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_valuation_snapshots_1` (`location_id`, `period_start`, `period_end`),
  KEY `idx_inventory_valuation_snapshots_location_id` (`location_id`),
  KEY `idx_inventory_valuation_snapshots_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `jurisdictions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Configured jurisdiction scope; BD initial, extensible',
 `code` VARCHAR(64) NULL COMMENT 'Configured jurisdiction scope; BD initial, extensible',
 `name` VARCHAR(255) NULL COMMENT 'Configured jurisdiction scope; BD initial, extensible',
 `status` VARCHAR(64) NULL COMMENT 'Configured jurisdiction scope; BD initial, extensible',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_jurisdictions_code` (`code`),
  KEY `idx_jurisdictions_status` (`status`),
  KEY `idx_jurisdictions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `leave_balances` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending HR scope',
 `leave_year` INT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `leave_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entitled_days` DECIMAL(12,3) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `used_days` DECIMAL(12,3) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_leave_balances_1` (`user_id`, `leave_year`, `leave_type`),
  UNIQUE KEY `uk_leave_balances_business_user_year_type` (`business_id`, `user_id`, `leave_year`, `leave_type`),
  KEY `idx_leave_balances_user_id` (`user_id`),
  KEY `idx_leave_balances_employee_id` (`employee_id`),
  KEY `idx_leave_balances_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `leave_requests` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending HR scope',
 `leave_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `start_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `end_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `decision_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_leave_requests_user_id` (`user_id`),
  KEY `idx_leave_requests_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_leave_requests_employee_id` (`employee_id`),
  KEY `idx_leave_requests_status` (`status`),
  KEY `idx_leave_requests_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `location_capabilities` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'What a location can do (POS, online fulfilment, pickup, dispatch, warehouse, returns)',
 `location_id` BIGINT NULL COMMENT 'What a location can do (POS, online fulfilment, pickup, dispatch, warehouse, returns)',
 `capability_code` VARCHAR(64) NULL COMMENT 'What a location can do (POS, online fulfilment, pickup, dispatch, warehouse, returns)',
 `status` VARCHAR(64) NULL COMMENT 'What a location can do (POS, online fulfilment, pickup, dispatch, warehouse, returns)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_location_capabilities_location_id_capability_code` (`location_id`, `capability_code`),
  KEY `idx_location_capabilities_location_id` (`location_id`),
  KEY `idx_location_capabilities_status` (`status`),
  KEY `idx_location_capabilities_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `location_manager_assignment_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `branch_manager_assignment_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `detail` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_location_manager_assignment_history_branch_manager_assignmen` (`branch_manager_assignment_id`),
  KEY `idx_location_manager_assignment_history_actor_user_id` (`actor_user_id`),
  KEY `idx_location_manager_assignment_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `location_manager_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `manager_user_id` BIGINT NOT NULL COMMENT 'Scoped location manager',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `permission_level` VARCHAR(64) NOT NULL DEFAULT 'STANDARD' COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `assigned_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_manager_assignments_1` (`manager_user_id`, `location_id`, `assigned_at`),
  KEY `idx_location_manager_assignments_manager_user_id` (`manager_user_id`),
  KEY `idx_location_manager_assignments_location_id` (`location_id`),
  KEY `idx_location_manager_assignments_assigned_by_user_id` (`assigned_by_user_id`),
  KEY `idx_location_manager_assignments_revoked_by_user_id` (`revoked_by_user_id`),
  KEY `idx_location_manager_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `location_service_zones` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `service_zone_id` BIGINT NOT NULL COMMENT 'Area coverage generalises to service zone (BD areas mapped as zones)',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_service_areas_1` (`location_id`, `service_zone_id`),
  KEY `idx_location_service_zones_location_id` (`location_id`),
  KEY `idx_location_service_zones_service_zone_id` (`service_zone_id`),
  KEY `idx_location_service_zones_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `location_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_location_status_history_location_id` (`location_id`),
  KEY `idx_location_status_history_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_location_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `locations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `area_id` BIGINT NOT NULL COMMENT 'BD address area retained; fulfilment coverage uses service_zones',
 `address_line` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `mobile` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approval_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `opening_time` TIME NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `closing_time` TIME NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `location_type` VARCHAR(255) NULL COMMENT 'store/outlet/branch/warehouse/fulfilment/pickup',
 `parent_location_id` BIGINT NULL COMMENT 'Optional location hierarchy',
 `jurisdiction_id` BIGINT NULL COMMENT 'Jurisdiction scope',
 `timezone` VARCHAR(64) NULL COMMENT 'Business-date/timezone handling',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branches_1` (`business_id`, `code`),
  UNIQUE KEY `uk_locations_id_business` (`id`, `business_id`),
  KEY `idx_locations_business_id` (`business_id`),
  KEY `idx_locations_area_id` (`area_id`),
  KEY `idx_locations_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_locations_jurisdiction_id` (`jurisdiction_id`),
  KEY `idx_locations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `login_attempts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `identifier` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `success` TINYINT(1) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `failure_reason` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `ip_address` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attempted_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_login_attempts_user_id` (`user_id`),
  KEY `idx_login_attempts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `marketplace_participation_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Vendor participation status audit',
 `participation_id` BIGINT NULL COMMENT 'Vendor participation status audit',
 `from` VARCHAR(255) NULL COMMENT 'Vendor participation status audit',
 `to_status` VARCHAR(255) NULL COMMENT 'Vendor participation status audit',
 `reason` TEXT NULL COMMENT 'Vendor participation status audit',
 `changed_by` VARCHAR(255) NULL COMMENT 'Vendor participation status audit',
 `changed_at` DATETIME(6) NULL COMMENT 'Vendor participation status audit',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_marketplace_participation_status_history_participation_id` (`participation_id`),
  KEY `idx_marketplace_participation_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `marketplace_participations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Vendor opt-in participation in marketplace',
 `business_id` BIGINT NULL COMMENT 'Vendor opt-in participation in marketplace',
 `approval_status` VARCHAR(255) NULL COMMENT 'Vendor opt-in participation in marketplace',
 `status` VARCHAR(64) NULL COMMENT 'Vendor opt-in participation in marketplace',
 `effective_from` DATETIME(6) NULL COMMENT 'Vendor opt-in participation in marketplace',
 `effective_to` DATETIME(6) NULL COMMENT 'Vendor opt-in participation in marketplace',
 `settlement_account_id` BIGINT NULL COMMENT 'Vendor opt-in participation in marketplace',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
 `approved_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
 `suspended_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_marketplace_participations_business_id` (`business_id`),
  KEY `idx_marketplace_participations_business_id` (`business_id`),
  KEY `idx_marketplace_participations_settlement_account_id` (`settlement_account_id`),
  KEY `idx_marketplace_participations_status` (`status`),
  KEY `idx_marketplace_participations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `minimum_order_config_histories` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `old_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `new_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_minimum_order_config_histories_location_id` (`location_id`),
  KEY `idx_minimum_order_config_histories_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_minimum_order_config_histories_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notification_attempts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `notification_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attempt_number` INT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `error_message` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attempted_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `next_retry_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_attempts_1` (`notification_id`, `attempt_number`),
  KEY `idx_notification_attempts_notification_id` (`notification_id`),
  KEY `idx_notification_attempts_status` (`status`),
  KEY `idx_notification_attempts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notification_preferences` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `channel` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_preferences_1` (`user_id`, `event_type`, `channel`),
  KEY `idx_notification_preferences_user_id` (`user_id`),
  KEY `idx_notification_preferences_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notification_templates` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `channel` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `language` VARCHAR(64) NOT NULL DEFAULT 'bn' COMMENT 'Carried forward; see entity note for scope generalisation',
 `subject` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `body_template` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_mandatory` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_templates_1` (`event_type`, `channel`, `language`),
  KEY `idx_notification_templates_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notifications` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `recipient_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `channel` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `title` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `body` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `related_entity_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `related_entity_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `dedupe_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `scheduled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sent_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `read_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `retention_until` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notifications_dedupe_key` (`dedupe_key`),
  KEY `idx_notifications_recipient_user_id` (`recipient_user_id`),
  KEY `idx_notifications_status` (`status`),
  KEY `idx_notifications_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `offline_sync_batches` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Offline POS upload batch',
 `terminal_id` BIGINT NULL COMMENT 'Offline POS upload batch',
 `sequence_from` VARCHAR(255) NULL COMMENT 'Offline POS upload batch',
 `sequence_to` VARCHAR(255) NULL COMMENT 'Offline POS upload batch',
 `received_at` DATETIME(6) NULL COMMENT 'Offline POS upload batch',
 `status` VARCHAR(64) NULL COMMENT 'Offline POS upload batch',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_offline_sync_batches_status` (`status`),
  KEY `idx_offline_sync_batches_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `offline_sync_events` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Offline event dedupe/conflict record',
 `batch_id` BIGINT NULL COMMENT 'Offline event dedupe/conflict record',
 `client_uuid` VARCHAR(255) NULL COMMENT 'Offline event dedupe/conflict record',
 `event_type` VARCHAR(255) NULL COMMENT 'Offline event dedupe/conflict record',
 `client_timestamp` VARCHAR(255) NULL COMMENT 'Offline event dedupe/conflict record',
 `payload_hash` TEXT NULL COMMENT 'Offline event dedupe/conflict record',
 `result_status` VARCHAR(255) NULL COMMENT 'Offline event dedupe/conflict record',
 `sales_order_id` BIGINT NULL COMMENT 'Offline event dedupe/conflict record',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_offline_sync_events_sales_order_id` (`sales_order_id`),
  KEY `idx_offline_sync_events_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `operating_expense_categories` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_system` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_operating_expense_categories_1` (`business_id`, `code`),
  KEY `idx_operating_expense_categories_business_id` (`business_id`),
  KEY `idx_operating_expense_categories_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `operating_expense_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `operating_expense_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `before_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `after_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_operating_expense_history_operating_expense_id` (`operating_expense_id`),
  KEY `idx_operating_expense_history_actor_user_id` (`actor_user_id`),
  KEY `idx_operating_expense_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `operating_expenses` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `category_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expense_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `receipt_file_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `voided_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `voided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `void_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `excluded_from_inventory_cost` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_operating_expenses_1` CHECK (excluded_from_inventory_cost=1),
  KEY `idx_operating_expenses_business_id` (`business_id`),
  KEY `idx_operating_expenses_location_id` (`location_id`),
  KEY `idx_operating_expenses_category_id` (`category_id`),
  KEY `idx_operating_expenses_created_by_user_id` (`created_by_user_id`),
  KEY `idx_operating_expenses_voided_by_user_id` (`voided_by_user_id`),
  KEY `idx_operating_expenses_status` (`status`),
  KEY `idx_operating_expenses_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `operational_alerts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `alert_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `severity` VARCHAR(64) NOT NULL DEFAULT 'INFO' COMMENT 'Carried forward; see entity note for scope generalisation',
 `title` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `detail` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `related_entity_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `related_entity_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'OPEN' COMMENT 'Carried forward; see entity note for scope generalisation',
 `acknowledged_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `acknowledged_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `resolved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_operational_alerts_acknowledged_by_user_id` (`acknowledged_by_user_id`),
  KEY `idx_operational_alerts_status` (`status`),
  KEY `idx_operational_alerts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_cancellations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `requested_by_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `request_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `decided_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `decision_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_order_cancellations_business_order_id` (`business_order_id`),
  KEY `idx_order_cancellations_requested_by_user_id` (`requested_by_user_id`),
  KEY `idx_order_cancellations_decided_by_user_id` (`decided_by_user_id`),
  KEY `idx_order_cancellations_status` (`status`),
  KEY `idx_order_cancellations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_item_allocations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Lot/serial allocation to order item',
 `order_item_id` BIGINT NULL COMMENT 'Lot/serial allocation to order item',
 `lot_id` BIGINT NULL COMMENT 'Lot/serial allocation to order item',
 `serialised_unit_id` BIGINT NULL COMMENT 'Lot/serial allocation to order item',
 `quantity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Lot/serial allocation to order item',
 `status` VARCHAR(64) NULL COMMENT 'Lot/serial allocation to order item',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_order_item_allocations_order_item_id` (`order_item_id`),
  KEY `idx_order_item_allocations_lot_id` (`lot_id`),
  KEY `idx_order_item_allocations_serialised_unit_id` (`serialised_unit_id`),
  KEY `idx_order_item_allocations_status` (`status`),
  KEY `idx_order_item_allocations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_name_snapshot` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_name_snapshot` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sku_snapshot` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_price_snapshot` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_discount_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_discount_allocated` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `line_total` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `cost_snapshot_wac` DECIMAL(14,4) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_redemption_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `product_type_snapshot` TEXT NULL COMMENT 'Product type at sale',
 `uom_id` BIGINT NULL COMMENT 'Sold unit of measure',
 `tax_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Line tax snapshot provisional',
 `fulfilment_status` VARCHAR(255) NULL COMMENT 'Line fulfilment state',
  PRIMARY KEY (`id`),
  KEY `idx_order_items_business_order_id` (`business_order_id`),
  KEY `idx_order_items_variant_id` (`variant_id`),
  KEY `idx_order_items_coupon_redemption_id` (`coupon_redemption_id`),
  KEY `idx_order_items_uom_id` (`uom_id`),
  KEY `idx_order_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_tax_lines` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Tax snapshot per business order/item',
 `business_order_id` BIGINT NULL COMMENT 'Tax snapshot per business order/item',
 `order_item_id` BIGINT NULL COMMENT 'Tax snapshot per business order/item',
 `tax_class_id` BIGINT NULL COMMENT 'Tax snapshot per business order/item',
 `rate_snapshot` TEXT NULL COMMENT 'Tax snapshot per business order/item',
 `taxable_base` VARCHAR(255) NULL COMMENT 'Tax snapshot per business order/item',
 `tax_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Tax snapshot per business order/item',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_order_tax_lines_business_order_id` (`business_order_id`),
  KEY `idx_order_tax_lines_order_item_id` (`order_item_id`),
  KEY `idx_order_tax_lines_tax_class_id` (`tax_class_id`),
  KEY `idx_order_tax_lines_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `otp_verifications` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `destination` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `purpose` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `otp_hash` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attempt_count` INT NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `blocked_until` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `consumed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `request_ip` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_otp_verifications_user_id` (`user_id`),
  KEY `idx_otp_verifications_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `password_reset_tokens` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `token_hash` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `used_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `request_ip` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_password_reset_tokens_token_hash` (`token_hash`),
  KEY `idx_password_reset_tokens_user_id` (`user_id`),
  KEY `idx_password_reset_tokens_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payment_allocations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `sale_payment_id` BIGINT NOT NULL COMMENT 'Parent renamed payment_transactions -> sale_payments; FK column renamed for consistency, reference semantics unchanged (Finding B)',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `allocated_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gateway_fee_allocated` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_allocations_1` (`sale_payment_id`, `business_order_id`),
  KEY `idx_payment_allocations_sale_payment_id` (`sale_payment_id`),
  KEY `idx_payment_allocations_business_order_id` (`business_order_id`),
  KEY `idx_payment_allocations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payment_attempts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `sales_order_id` BIGINT NOT NULL COMMENT 'Sales-order core',
 `idempotency_key` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `request_hash` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider` VARCHAR(64) NOT NULL DEFAULT 'SSLCOMMERZ' COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider_session_key` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `response_snapshot` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_attempts_idempotency_key` (`idempotency_key`),
  KEY `idx_payment_attempts_sales_order_id` (`sales_order_id`),
  KEY `idx_payment_attempts_status` (`status`),
  KEY `idx_payment_attempts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payment_methods` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Configured tender types by channel/business',
 `code` VARCHAR(64) NULL COMMENT 'Configured tender types by channel/business',
 `name` VARCHAR(255) NULL COMMENT 'Configured tender types by channel/business',
 `tender_kind` VARCHAR(255) NULL COMMENT 'Configured tender types by channel/business',
 `status` VARCHAR(64) NULL COMMENT 'Configured tender types by channel/business',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_payment_methods_status` (`status`),
  KEY `idx_payment_methods_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payment_webhook_events` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider_event_id` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sale_payment_id` BIGINT NULL COMMENT 'Parent renamed payment_transactions -> sale_payments; FK column renamed for consistency, reference semantics unchanged (Finding B)',
 `event_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payload` JSON NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `signature_valid` TINYINT(1) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `processing_status` VARCHAR(64) NOT NULL DEFAULT 'RECEIVED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_webhook_events_1` (`provider`, `provider_event_id`),
  KEY `idx_payment_webhook_events_sale_payment_id` (`sale_payment_id`),
  KEY `idx_payment_webhook_events_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permission_actions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permission_actions_code` (`code`),
  KEY `idx_permission_actions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permission_categories` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_sensitive` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permission_categories_code` (`code`),
  KEY `idx_permission_categories_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permission_change_logs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `role_id` BIGINT NOT NULL COMMENT 'Changed subject becomes role; actor remains changed_by_user_id',
 `permission_category_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `permission_action_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `change_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_permission_change_logs_role_id` (`role_id`),
  KEY `idx_permission_change_logs_permission_category_id` (`permission_category_id`),
  KEY `idx_permission_change_logs_permission_action_id` (`permission_action_id`),
  KEY `idx_permission_change_logs_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_permission_change_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pickup_details` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Pickup ready/code/collection record',
 `fulfilment_id` BIGINT NULL COMMENT 'Pickup ready/code/collection record',
 `pickup_location_id` BIGINT NULL COMMENT 'Pickup ready/code/collection record',
 `ready_at` DATETIME(6) NULL COMMENT 'Pickup ready/code/collection record',
 `pickup_code_ref` VARCHAR(255) NULL COMMENT 'Pickup ready/code/collection record',
 `collected_by` VARCHAR(255) NULL COMMENT 'Pickup ready/code/collection record',
 `collected_at` DATETIME(6) NULL COMMENT 'Pickup ready/code/collection record',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pickup_details_fulfilment_id` (`fulfilment_id`),
  KEY `idx_pickup_details_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `platform_staff_profiles` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `full_name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_main_admin` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `designation` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_profiles_user_id` (`user_id`),
  KEY `idx_platform_staff_profiles_user_id` (`user_id`),
  KEY `idx_platform_staff_profiles_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pos_cash_reconciliations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'POS session/drawer cash reconciliation',
 `pos_session_id` BIGINT NULL COMMENT 'POS session/drawer cash reconciliation',
 `drawer_id` BIGINT NULL COMMENT 'POS session/drawer cash reconciliation',
 `business_date` DATE NULL COMMENT 'POS session/drawer cash reconciliation',
 `expected_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'POS session/drawer cash reconciliation',
 `counted_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'POS session/drawer cash reconciliation',
 `banked_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'POS session/drawer cash reconciliation',
 `variance` VARCHAR(255) NULL COMMENT 'POS session/drawer cash reconciliation',
 `status` VARCHAR(64) NULL COMMENT 'POS session/drawer cash reconciliation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pos_cash_reconciliations_pos_session_id` (`pos_session_id`),
  KEY `idx_pos_cash_reconciliations_status` (`status`),
  KEY `idx_pos_cash_reconciliations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pos_receipts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'POS receipt issue/reprint events',
 `sales_order_id` BIGINT NULL COMMENT 'POS receipt issue/reprint events',
 `terminal_id` BIGINT NULL COMMENT 'POS receipt issue/reprint events',
 `receipt_number` VARCHAR(255) NULL COMMENT 'POS receipt issue/reprint events',
 `event_type` VARCHAR(255) NULL COMMENT 'POS receipt issue/reprint events',
 `issued_at` DATETIME(6) NULL COMMENT 'POS receipt issue/reprint events',
 `issued_by` VARCHAR(255) NULL COMMENT 'POS receipt issue/reprint events',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pos_receipts_sales_order_id` (`sales_order_id`),
  KEY `idx_pos_receipts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pos_sessions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Cashier shift/session',
 `terminal_id` BIGINT NULL COMMENT 'Cashier shift/session',
 `location_id` BIGINT NULL COMMENT 'Cashier shift/session',
 `cashier_user_id` BIGINT NULL COMMENT 'Cashier shift/session',
 `opened_at` DATETIME(6) NULL COMMENT 'Cashier shift/session',
 `closed_at` DATETIME(6) NULL COMMENT 'Cashier shift/session',
 `opening_float` VARCHAR(255) NULL COMMENT 'Cashier shift/session',
 `closing_count` VARCHAR(255) NULL COMMENT 'Cashier shift/session',
 `variance` VARCHAR(255) NULL COMMENT 'Cashier shift/session',
 `status` VARCHAR(64) NULL COMMENT 'Cashier shift/session',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pos_sessions_location_id` (`location_id`),
  KEY `idx_pos_sessions_cashier_user_id` (`cashier_user_id`),
  KEY `idx_pos_sessions_status` (`status`),
  KEY `idx_pos_sessions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pos_terminal_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Cashier-terminal assignment window',
 `terminal_id` BIGINT NULL COMMENT 'Cashier-terminal assignment window',
 `user_id` BIGINT NULL COMMENT 'Cashier-terminal assignment window',
 `assigned_at` DATETIME(6) NULL COMMENT 'Cashier-terminal assignment window',
 `revoked_at` DATETIME(6) NULL COMMENT 'Cashier-terminal assignment window',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pos_terminal_assignments_user_id` (`user_id`),
  KEY `idx_pos_terminal_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pos_terminals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Registered POS terminal/device',
 `location_id` BIGINT NULL COMMENT 'Registered POS terminal/device',
 `code` VARCHAR(64) NULL COMMENT 'Registered POS terminal/device',
 `device_identity` VARCHAR(255) NULL COMMENT 'Registered POS terminal/device',
 `status` VARCHAR(64) NULL COMMENT 'Registered POS terminal/device',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_pos_terminals_location_id` (`location_id`),
  KEY `idx_pos_terminals_status` (`status`),
  KEY `idx_pos_terminals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `price_list_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Location price via price list scope; exact scope unresolved',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `selling_price` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `compare_at_price` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_from` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_to` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_product_prices_1` (`location_id`, `variant_id`, `effective_from`),
  KEY `idx_price_list_items_location_id` (`location_id`),
  KEY `idx_price_list_items_variant_id` (`variant_id`),
  KEY `idx_price_list_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `price_lists` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Scoped price lists',
 `business_id` BIGINT NULL COMMENT 'Scoped price lists',
 `channel_id` BIGINT NULL COMMENT 'Scoped price lists',
 `location_id` BIGINT NULL COMMENT 'Scoped price lists',
 `storefront_id` BIGINT NULL COMMENT 'Scoped price lists',
 `currency_code` CHAR(3) NOT NULL DEFAULT 'BDT' COMMENT 'Scoped price lists',
 `tax_inclusive` VARCHAR(255) NULL COMMENT 'Scoped price lists',
 `effective_from` DATETIME(6) NULL COMMENT 'Scoped price lists',
 `effective_to` DATETIME(6) NULL COMMENT 'Scoped price lists',
 `status` VARCHAR(64) NULL COMMENT 'Scoped price lists',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_price_lists_business_id` (`business_id`),
  KEY `idx_price_lists_channel_id` (`channel_id`),
  KEY `idx_price_lists_location_id` (`location_id`),
  KEY `idx_price_lists_storefront_id` (`storefront_id`),
  KEY `idx_price_lists_currency_code` (`currency_code`),
  KEY `idx_price_lists_status` (`status`),
  KEY `idx_price_lists_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_attribute_values` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Product-level typed attribute values',
 `product_id` BIGINT NULL COMMENT 'Product-level typed attribute values',
 `attribute_definition_id` BIGINT NULL COMMENT 'Product-level typed attribute values',
 `option_id` BIGINT NULL COMMENT 'Product-level typed attribute values',
 `value_text` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Product-level typed attribute values',
 `value_number` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Product-level typed attribute values',
 `value_date` DATE NULL COMMENT 'Product-level typed attribute values',
 `value_boolean` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Product-level typed attribute values',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_product_attribute_values_product_id` (`product_id`),
  KEY `idx_product_attribute_values_attribute_definition_id` (`attribute_definition_id`),
  KEY `idx_product_attribute_values_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_categories` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `parent_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `slug` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `image_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `deleted_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven; added 2026-12-31 for soft-delete parity',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_categories_slug` (`slug`),
  KEY `idx_product_categories_parent_id` (`parent_id`),
  KEY `idx_product_categories_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_compliance_approvals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Product compliance review evidence',
 `product_id` BIGINT NULL COMMENT 'Product compliance review evidence',
 `rule_id` BIGINT NULL COMMENT 'Product compliance review evidence',
 `status` VARCHAR(64) NULL COMMENT 'Product compliance review evidence',
 `reviewed_by` VARCHAR(255) NULL COMMENT 'Product compliance review evidence',
 `reviewed_at` DATETIME(6) NULL COMMENT 'Product compliance review evidence',
 `expires_at` DATETIME(6) NULL COMMENT 'Product compliance review evidence',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_product_compliance_approvals_product_id` (`product_id`),
  KEY `idx_product_compliance_approvals_status` (`status`),
  KEY `idx_product_compliance_approvals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_discounts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discount_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `discount_value` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `starts_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `ends_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_product_discounts_1` CHECK (discount_type IN ('PERCENT','FIXED')),
  KEY `idx_product_discounts_business_id` (`business_id`),
  KEY `idx_product_discounts_location_id` (`location_id`),
  KEY `idx_product_discounts_variant_id` (`variant_id`),
  KEY `idx_product_discounts_product_id` (`product_id`),
  KEY `idx_product_discounts_created_by_user_id` (`created_by_user_id`),
  KEY `idx_product_discounts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_identifiers` (
 `identifier_value` VARCHAR(64) NULL COMMENT 'Typed identifier rows; multiple barcodes possible',
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Barcodes/GTIN/ISBN/MPN/internal codes',
 `variant_id` BIGINT NULL COMMENT 'Barcodes/GTIN/ISBN/MPN/internal codes',
 `identifier_type` VARCHAR(255) NULL COMMENT 'Barcodes/GTIN/ISBN/MPN/internal codes',
 `is_primary` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Barcodes/GTIN/ISBN/MPN/internal codes',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_product_identifiers_variant_id` (`variant_id`),
  KEY `idx_product_identifiers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_media` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `image_url` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sort_order` INT NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_primary` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_product_media_product_id` (`product_id`),
  KEY `idx_product_media_variant_id` (`variant_id`),
  KEY `idx_product_media_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_types` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `code` VARCHAR(64) NULL COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `name` VARCHAR(255) NULL COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `requires_stock` VARCHAR(255) NULL COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `fulfilment_kind` VARCHAR(255) NULL COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `status` VARCHAR(64) NULL COMMENT 'Approved types: physical, digital, service, bundle/composite',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_types_code` (`code`),
  KEY `idx_product_types_status` (`status`),
  KEY `idx_product_types_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_uom_conversions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Sell/stock/purchase UOM conversions',
 `variant_id` BIGINT NULL COMMENT 'Sell/stock/purchase UOM conversions',
 `from_unit_id` BIGINT NULL COMMENT 'Sell/stock/purchase UOM conversions',
 `to_unit_id` BIGINT NULL COMMENT 'Sell/stock/purchase UOM conversions',
 `conversion_factor` VARCHAR(255) NULL COMMENT 'Sell/stock/purchase UOM conversions',
 `precision` VARCHAR(255) NULL COMMENT 'Sell/stock/purchase UOM conversions',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_product_uom_conversions_variant_id` (`variant_id`),
  KEY `idx_product_uom_conversions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_variants` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sku` VARCHAR(64) NOT NULL COMMENT 'Uniqueness scope unresolved; global UK not carried forward silently',
 `variant_name` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `weight_grams` INT NULL COMMENT 'Becomes dimension/attribute value; retained provisionally',
 `pack_size` VARCHAR(255) NULL COMMENT 'Becomes structured attribute/UOM conversion; retained provisionally',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NULL COMMENT 'Denormalised owning business for SKU scope/coherence provisional',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_variants_business_sku` (`business_id`, `sku`),
  KEY `idx_product_variants_product_id` (`product_id`),
  KEY `idx_product_variants_business_id` (`business_id`),
  KEY `idx_product_variants_status` (`status`),
  KEY `idx_product_variants_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `products` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `category_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `subcategory_id` BIGINT NULL COMMENT 'Remove-candidate only if category tree confirmed as single hierarchy; not dropped in Stage 1',
 `brand_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `slug` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_of_measure_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_visible` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `product_type_id` BIGINT NULL COMMENT 'Approved product type',
 `inventory_tracking_mode` VARCHAR(255) NULL COMMENT 'none/quantity/lot/lot+expiry/serial',
 `tax_class_id` BIGINT NULL COMMENT 'Tax classification provisional',
 `compliance_status` VARCHAR(255) NULL COMMENT 'Compliance approval state provisional',
 `deleted_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_products_1` (`business_id`, `slug`),
  KEY `idx_products_business_id` (`business_id`),
  KEY `idx_products_category_id` (`category_id`),
  KEY `idx_products_subcategory_id` (`subcategory_id`),
  KEY `idx_products_brand_id` (`brand_id`),
  KEY `idx_products_unit_of_measure_id` (`unit_of_measure_id`),
  KEY `idx_products_product_type_id` (`product_type_id`),
  KEY `idx_products_tax_class_id` (`tax_class_id`),
  KEY `idx_products_status` (`status`),
  KEY `idx_products_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `promotional_expenses` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `expense_type` VARCHAR(64) NOT NULL DEFAULT 'FREE_DELIVERY' COMMENT 'Carried forward; see entity note for scope generalisation',
 `waived_delivery_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_share_component_amount` DECIMAL(14,2) NOT NULL COMMENT 'Delivery personnel terminology; finance semantics preserved',
 `business_retained_component_amount` DECIMAL(14,2) NOT NULL COMMENT 'Foregone retained component (3A), never income',
 `recorded_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'RECORDED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_promotional_expenses_shop_order_id` (`business_order_id`),
  CONSTRAINT `chk_promotional_expenses_1` CHECK (waived_delivery_amount=delivery_personnel_share_component_amount+business_retained_component_amount),
  KEY `idx_promotional_expenses_business_id` (`business_id`),
  KEY `idx_promotional_expenses_location_id` (`location_id`),
  KEY `idx_promotional_expenses_business_order_id` (`business_order_id`),
  KEY `idx_promotional_expenses_status` (`status`),
  KEY `idx_promotional_expenses_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_acquisition_costs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `purchase_bill_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `goods_receipt_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `cost_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `allocation_method` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `capitalised_to_inventory` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_purchase_acquisition_costs_1` CHECK (cost_type IN ('TRANSPORT','LOADING','UNLOADING','OTHER_DIRECT')),
  CONSTRAINT `chk_purchase_acquisition_costs_2` CHECK (capitalised_to_inventory=1),
  KEY `idx_purchase_acquisition_costs_purchase_bill_id` (`purchase_bill_id`),
  KEY `idx_purchase_acquisition_costs_goods_receipt_id` (`goods_receipt_id`),
  KEY `idx_purchase_acquisition_costs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_bill_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `purchase_bill_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_price` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `line_total` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_purchase_bill_items_purchase_bill_id` (`purchase_bill_id`),
  KEY `idx_purchase_bill_items_variant_id` (`variant_id`),
  KEY `idx_purchase_bill_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_bills` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `goods_receipt_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `bill_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `bill_date` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `subtotal` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `acquisition_cost_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `paid_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_status` VARCHAR(64) NOT NULL DEFAULT 'UNPAID' COMMENT 'Carried forward; see entity note for scope generalisation',
 `invoice_file_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_purchase_bills_1` (`supplier_id`, `bill_number`),
  KEY `idx_purchase_bills_business_id` (`business_id`),
  KEY `idx_purchase_bills_location_id` (`location_id`),
  KEY `idx_purchase_bills_supplier_id` (`supplier_id`),
  KEY `idx_purchase_bills_goods_receipt_id` (`goods_receipt_id`),
  KEY `idx_purchase_bills_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_order_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `purchase_order_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_ordered` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_price` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `line_total` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_purchase_order_items_purchase_order_id` (`purchase_order_id`),
  KEY `idx_purchase_order_items_variant_id` (`variant_id`),
  KEY `idx_purchase_order_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `purchase_orders` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `po_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'DRAFT' COMMENT 'Carried forward; see entity note for scope generalisation',
 `ordered_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expected_at` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_purchase_orders_po_number` (`po_number`),
  KEY `idx_purchase_orders_business_id` (`business_id`),
  KEY `idx_purchase_orders_location_id` (`location_id`),
  KEY `idx_purchase_orders_supplier_id` (`supplier_id`),
  KEY `idx_purchase_orders_created_by_user_id` (`created_by_user_id`),
  KEY `idx_purchase_orders_status` (`status`),
  KEY `idx_purchase_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `refund_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `order_item_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_price_snapshot` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gross_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_allocated_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `net_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_refund_items_refund_id` (`refund_id`),
  KEY `idx_refund_items_order_item_id` (`order_item_id`),
  KEY `idx_refund_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `refund_reversals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `previous_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversed_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_refund_reversals_refund_id` (`refund_id`),
  KEY `idx_refund_reversals_actor_user_id` (`actor_user_id`),
  KEY `idx_refund_reversals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `refund_transactions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attempt_number` INT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider_refund_id` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `processed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `failure_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refund_transactions_idempotency_key` (`idempotency_key`),
  UNIQUE KEY `uk_refund_transactions_1` (`refund_id`, `attempt_number`),
  KEY `idx_refund_transactions_refund_id` (`refund_id`),
  KEY `idx_refund_transactions_status` (`status`),
  KEY `idx_refund_transactions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `refunds` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `refund_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sale_payment_id` BIGINT NULL COMMENT 'Parent renamed payment_transactions -> sale_payments; FK column renamed for consistency, reference semantics unchanged (Finding B)',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `return_request_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `requested_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `requested_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_amount` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `net_refund_to_customer` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `gateway_fee_refunded_to_customer` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `gateway_fee_absorbed_by_platform` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_amount_reversed` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `commission_adjustment_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_review_due_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_reviewed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `admin_decided_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `admin_decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refunds_refund_reference` (`refund_reference`),
  UNIQUE KEY `uk_refunds_idempotency_key` (`idempotency_key`),
  KEY `idx_refunds_sale_payment_id` (`sale_payment_id`),
  KEY `idx_refunds_business_order_id` (`business_order_id`),
  KEY `idx_refunds_return_request_id` (`return_request_id`),
  KEY `idx_refunds_requested_by_user_id` (`requested_by_user_id`),
  KEY `idx_refunds_admin_decided_by_user_id` (`admin_decided_by_user_id`),
  KEY `idx_refunds_status` (`status`),
  KEY `idx_refunds_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `replacement_orders` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `original_business_order_id` BIGINT NOT NULL COMMENT 'Business-order core',
 `replacement_business_order_id` BIGINT NULL COMMENT 'Business-order core',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `price_difference` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_replacement_orders_return_request_id` (`return_request_id`),
  KEY `idx_replacement_orders_original_business_order_id` (`original_business_order_id`),
  KEY `idx_replacement_orders_replacement_business_order_id` (`replacement_business_order_id`),
  KEY `idx_replacement_orders_status` (`status`),
  KEY `idx_replacement_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `report_generation_logs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `report_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `report_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `format` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `generated_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `parameters` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `file_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'GENERATED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `generated_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_generation_logs_report_reference` (`report_reference`),
  KEY `idx_report_generation_logs_generated_by_user_id` (`generated_by_user_id`),
  KEY `idx_report_generation_logs_status` (`status`),
  KEY `idx_report_generation_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `return_inspections` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `inspected_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `condition_result` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `restockable` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `inspected_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_return_inspections_return_request_id` (`return_request_id`),
  KEY `idx_return_inspections_inspected_by_user_id` (`inspected_by_user_id`),
  KEY `idx_return_inspections_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `return_pickups` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_user_id` BIGINT NULL COMMENT 'Delivery personnel terminology',
 `status` VARCHAR(64) NOT NULL DEFAULT 'SCHEDULED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `scheduled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `picked_up_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `pickup_cost` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `cost_bearer` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `failure_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_return_pickups_return_request_id` (`return_request_id`),
  KEY `idx_return_pickups_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_return_pickups_status` (`status`),
  KEY `idx_return_pickups_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `return_request_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `order_item_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `condition_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_return_request_items_return_request_id` (`return_request_id`),
  KEY `idx_return_request_items_order_item_id` (`order_item_id`),
  KEY `idx_return_request_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `return_requests` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `customer_id` BIGINT NOT NULL COMMENT 'Customer vs login-user identity unresolved',
 `requested_action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `photo_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `video_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `requested_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_review_due_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `owner_decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `admin_decided_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `admin_decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_return_requests_return_reference` (`return_reference`),
  CONSTRAINT `chk_return_requests_1` CHECK (requested_action IN ('REFUND','REPLACEMENT','EXCHANGE')),
  KEY `idx_return_requests_business_order_id` (`business_order_id`),
  KEY `idx_return_requests_customer_id` (`customer_id`),
  KEY `idx_return_requests_admin_decided_by_user_id` (`admin_decided_by_user_id`),
  KEY `idx_return_requests_status` (`status`),
  KEY `idx_return_requests_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `return_stock_adjustments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_request_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_inspection_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `action` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_cost_snapshot` DECIMAL(14,4) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `inventory_movement_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_return_stock_adjustments_return_request_id` (`return_request_id`),
  KEY `idx_return_stock_adjustments_return_inspection_id` (`return_inspection_id`),
  KEY `idx_return_stock_adjustments_location_id` (`location_id`),
  KEY `idx_return_stock_adjustments_variant_id` (`variant_id`),
  KEY `idx_return_stock_adjustments_batch_id` (`batch_id`),
  KEY `idx_return_stock_adjustments_inventory_movement_id` (`inventory_movement_id`),
  KEY `idx_return_stock_adjustments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `review_edit_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `review_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `before_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `after_values` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `edited_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `edited_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_review_edit_history_review_id` (`review_id`),
  KEY `idx_review_edit_history_edited_by_user_id` (`edited_by_user_id`),
  KEY `idx_review_edit_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reviews` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `customer_id` BIGINT NOT NULL COMMENT 'Customer vs login-user identity unresolved',
 `business_id` BIGINT NULL COMMENT 'Shop scope becomes business scope',
 `delivery_personnel_user_id` BIGINT NULL COMMENT 'Delivery personnel terminology',
 `business_rating` INT NULL COMMENT 'Business rating separated from product/location/delivery',
 `delivery_rating` INT NULL COMMENT 'Only where delivery occurred',
 `feedback` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'VISIBLE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_reviews_1` (`business_order_id`, `customer_id`),
  CONSTRAINT `chk_reviews_1` CHECK (business_rating IS NULL OR business_rating BETWEEN 1 AND 5),
  CONSTRAINT `chk_reviews_2` CHECK (delivery_rating IS NULL OR delivery_rating BETWEEN 1 AND 5),
  KEY `idx_reviews_business_order_id` (`business_order_id`),
  KEY `idx_reviews_customer_id` (`customer_id`),
  KEY `idx_reviews_business_id` (`business_id`),
  KEY `idx_reviews_delivery_personnel_user_id` (`delivery_personnel_user_id`),
  KEY `idx_reviews_status` (`status`),
  KEY `idx_reviews_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `role_permissions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `role_id` BIGINT NOT NULL COMMENT 'Permission subject becomes role, not admin user',
 `permission_category_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `permission_action_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `granted_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `granted_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoke_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `scope_type` VARCHAR(64) NOT NULL COMMENT '**Permission applicability scope type only** (scope level at which the grant may be exercised); not user scope — actual user scope is `scoped_role_assignments.scope_type`',
 `revoked_by_user_id` BIGINT NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_permission_assignments_1` (`role_id`, `permission_category_id`, `permission_action_id`, `granted_at`),
  KEY `idx_role_permissions_role_id` (`role_id`),
  KEY `idx_role_permissions_permission_category_id` (`permission_category_id`),
  KEY `idx_role_permissions_permission_action_id` (`permission_action_id`),
  KEY `idx_role_permissions_granted_by_user_id` (`granted_by_user_id`),
  KEY `idx_role_permissions_revoked_by_user_id` (`revoked_by_user_id`),
  KEY `idx_role_permissions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `roles` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_system` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_roles_code` (`code`),
  KEY `idx_roles_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sale_payments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `transaction_reference` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sales_order_id` BIGINT NOT NULL COMMENT 'Sales-order core',
 `payment_attempt_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `provider_transaction_id` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gateway_fee` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `paid_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `verified_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `verification_response` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `payment_method_id` BIGINT NULL COMMENT 'Configured tender type',
 `pos_session_id` BIGINT NULL COMMENT 'POS cash/card session',
 `cash_drawer_id` BIGINT NULL COMMENT 'POS cash drawer',
 `carrier_id` BIGINT NULL COMMENT 'Carrier-collected payment provisional',
 `idempotency_key` VARCHAR(128) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_transactions_transaction_reference` (`transaction_reference`),
  UNIQUE KEY `uk_payment_transactions_1` (`provider`, `provider_transaction_id`),
  UNIQUE KEY `uk_sale_payments_idempotency_key` (`idempotency_key`),
  KEY `idx_sale_payments_sales_order_id` (`sales_order_id`),
  KEY `idx_sale_payments_payment_attempt_id` (`payment_attempt_id`),
  KEY `idx_sale_payments_payment_method_id` (`payment_method_id`),
  KEY `idx_sale_payments_pos_session_id` (`pos_session_id`),
  KEY `idx_sale_payments_cash_drawer_id` (`cash_drawer_id`),
  KEY `idx_sale_payments_carrier_id` (`carrier_id`),
  KEY `idx_sale_payments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sales_channels` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Channel catalogue: POS, own online, marketplace',
 `code` VARCHAR(64) NULL COMMENT 'Channel catalogue: POS, own online, marketplace',
 `name` VARCHAR(255) NULL COMMENT 'Channel catalogue: POS, own online, marketplace',
 `status` VARCHAR(64) NULL COMMENT 'Channel catalogue: POS, own online, marketplace',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sales_channels_code` (`code`),
  KEY `idx_sales_channels_status` (`status`),
  KEY `idx_sales_channels_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sales_order_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `sales_order_id` BIGINT NOT NULL COMMENT 'Sales-order core',
 `from_status` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `to_status` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_role` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_sales_order_status_history_sales_order_id` (`sales_order_id`),
  KEY `idx_sales_order_status_history_actor_user_id` (`actor_user_id`),
  KEY `idx_sales_order_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sales_orders` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `order_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `customer_id` BIGINT NOT NULL COMMENT 'Customer vs login-user identity unresolved; POS walk-in/guest policy',
 `customer_address_id` BIGINT NULL COMMENT 'Nullable: POS/pickup/digital/service need no delivery address',
 `address_snapshot` JSON NULL COMMENT 'Nullable with address; snapshot preserved when present',
 `payment_method_summary` VARCHAR(64) NOT NULL COMMENT 'Split tender makes single header method derived only',
 `payment_status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `subtotal` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `product_discount_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `coupon_discount_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `fulfilment_charge_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Delivery/pickup/carrier charge total by method',
 `gateway_fee` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `grand_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `placed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `checkout_expires_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'POS/own online/marketplace channel',
 `storefront_id` BIGINT NULL COMMENT 'Own online storefront where applicable',
 `pos_terminal_id` BIGINT NULL COMMENT 'POS terminal where channel=POS',
 `pos_session_id` BIGINT NULL COMMENT 'POS session where channel=POS',
 `client_offline_uuid` VARCHAR(255) NULL COMMENT 'Offline POS idempotency',
 `currency_code` CHAR(3) NOT NULL DEFAULT 'BDT' COMMENT 'Initial BDT, extensible',
 `tax_total` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Order tax total snapshot provisional',
 `fulfilment_method` VARCHAR(255) NULL COMMENT 'Counter/pickup/internal/carrier/digital/service summary',
 `balance_due_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_customer_orders_order_number` (`order_number`),
  UNIQUE KEY `uk_customer_orders_idempotency_key` (`idempotency_key`),
  UNIQUE KEY `uk_sales_orders_client_offline_uuid` (`client_offline_uuid`),
  KEY `idx_sales_orders_customer_id` (`customer_id`),
  KEY `idx_sales_orders_customer_address_id` (`customer_address_id`),
  KEY `idx_sales_orders_channel_id` (`channel_id`),
  KEY `idx_sales_orders_storefront_id` (`storefront_id`),
  KEY `idx_sales_orders_pos_terminal_id` (`pos_terminal_id`),
  KEY `idx_sales_orders_pos_session_id` (`pos_session_id`),
  KEY `idx_sales_orders_currency_code` (`currency_code`),
  KEY `idx_sales_orders_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `scoped_configuration_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `system_configuration_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `old_value` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `new_value` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `changed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_scoped_configuration_history_system_configuration_id` (`system_configuration_id`),
  KEY `idx_scoped_configuration_history_changed_by_user_id` (`changed_by_user_id`),
  KEY `idx_scoped_configuration_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `scoped_configurations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `config_key` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `config_value` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `value_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_sensitive` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `updated_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `scope_type` VARCHAR(64) NOT NULL COMMENT 'platform/business/location/channel',
 `business_id` BIGINT NULL COMMENT 'Business config scope',
 `location_id` BIGINT NULL COMMENT 'Location config scope',
 `channel_id` BIGINT NULL COMMENT 'Channel config scope',
 `effective_from` DATETIME(6) NULL COMMENT 'Config validity start',
 `effective_to` DATETIME(6) NULL COMMENT 'Config validity end',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_system_configurations_config_key` (`config_key`),
  KEY `idx_scoped_configurations_updated_by_user_id` (`updated_by_user_id`),
  KEY `idx_scoped_configurations_business_id` (`business_id`),
  KEY `idx_scoped_configurations_location_id` (`location_id`),
  KEY `idx_scoped_configurations_channel_id` (`channel_id`),
  KEY `idx_scoped_configurations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `scoped_role_assignments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `role_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `granted_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `granted_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `scope_type` VARCHAR(64) NOT NULL COMMENT '**Actual user permission scope**: platform/business/location/storefront where the user holds the role',
 `business_id` BIGINT NULL COMMENT 'Business scope',
 `location_id` BIGINT NULL COMMENT 'Location scope',
 `storefront_id` BIGINT NULL COMMENT 'Storefront scope',
 `effective_from` DATETIME(6) NULL COMMENT 'Assignment validity start',
 `effective_to` DATETIME(6) NULL COMMENT 'Assignment validity end',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_role_assignments_1` (`user_id`, `role_id`, `granted_at`),
  CONSTRAINT `chk_scoped_role_scope_coherence` CHECK ((scope_type='PLATFORM' AND business_id IS NULL AND location_id IS NULL AND storefront_id IS NULL) OR (scope_type='BUSINESS' AND business_id IS NOT NULL) OR (scope_type='LOCATION' AND business_id IS NOT NULL AND location_id IS NOT NULL) OR (scope_type='STOREFRONT' AND business_id IS NOT NULL AND storefront_id IS NOT NULL)),
  KEY `idx_scoped_role_assignments_user_id` (`user_id`),
  KEY `idx_scoped_role_assignments_role_id` (`role_id`),
  KEY `idx_scoped_role_assignments_granted_by_user_id` (`granted_by_user_id`),
  KEY `idx_scoped_role_assignments_revoked_by_user_id` (`revoked_by_user_id`),
  KEY `idx_scoped_role_assignments_business_id` (`business_id`),
  KEY `idx_scoped_role_assignments_storefront_id` (`storefront_id`),
  KEY `idx_scoped_role_assignments_location_id` (`location_id`),
  KEY `idx_scoped_role_assignments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `security_event_logs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `event_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `outcome` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `ip_address` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `detail` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `occurred_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_security_event_logs_user_id` (`user_id`),
  KEY `idx_security_event_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sensitive_action_approvals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `sensitive_action_config_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `requested_by_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entity_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entity_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payload` JSON NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `decided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `decision_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_sensitive_action_approvals_sensitive_action_config_id` (`sensitive_action_config_id`),
  KEY `idx_sensitive_action_approvals_requested_by_user_id` (`requested_by_user_id`),
  KEY `idx_sensitive_action_approvals_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_sensitive_action_approvals_status` (`status`),
  KEY `idx_sensitive_action_approvals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sensitive_action_configs` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `action_code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `requires_approval` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sensitive_action_configs_action_code` (`action_code`),
  KEY `idx_sensitive_action_configs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `serialised_units` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Individual serial-numbered unit',
 `variant_id` BIGINT NULL COMMENT 'Individual serial-numbered unit',
 `serial_number` VARCHAR(255) NULL COMMENT 'Individual serial-numbered unit',
 `location_id` BIGINT NULL COMMENT 'Individual serial-numbered unit',
 `bin_id` BIGINT NULL COMMENT 'Individual serial-numbered unit',
 `lot_id` BIGINT NULL COMMENT 'Individual serial-numbered unit',
 `status` VARCHAR(64) NULL COMMENT 'Individual serial-numbered unit',
 `acquisition_cost` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Individual serial-numbered unit',
 `order_item_id` BIGINT NULL COMMENT 'Individual serial-numbered unit',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_serialised_units_variant_id` (`variant_id`),
  KEY `idx_serialised_units_location_id` (`location_id`),
  KEY `idx_serialised_units_lot_id` (`lot_id`),
  KEY `idx_serialised_units_order_item_id` (`order_item_id`),
  KEY `idx_serialised_units_status` (`status`),
  KEY `idx_serialised_units_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `service_bookings` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Service appointment/booking',
 `order_item_id` BIGINT NULL COMMENT 'Service appointment/booking',
 `service_definition_id` BIGINT NULL COMMENT 'Service appointment/booking',
 `resource_id` BIGINT NULL COMMENT 'Service appointment/booking',
 `starts_at` DATETIME(6) NULL COMMENT 'Service appointment/booking',
 `ends_at` DATETIME(6) NULL COMMENT 'Service appointment/booking',
 `status` VARCHAR(64) NULL COMMENT 'Service appointment/booking',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_service_bookings_order_item_id` (`order_item_id`),
  KEY `idx_service_bookings_service_definition_id` (`service_definition_id`),
  KEY `idx_service_bookings_status` (`status`),
  KEY `idx_service_bookings_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `service_definitions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Bookable service definition',
 `variant_id` BIGINT NULL COMMENT 'Bookable service definition',
 `duration_minutes` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Bookable service definition',
 `capacity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Bookable service definition',
 `status` VARCHAR(64) NULL COMMENT 'Bookable service definition',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_service_definitions_variant_id` (`variant_id`),
  KEY `idx_service_definitions_status` (`status`),
  KEY `idx_service_definitions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `service_resources` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Staff/room/equipment resource',
 `business_id` BIGINT NULL COMMENT 'Staff/room/equipment resource',
 `location_id` BIGINT NULL COMMENT 'Staff/room/equipment resource',
 `resource_type` VARCHAR(255) NULL COMMENT 'Staff/room/equipment resource',
 `name` VARCHAR(255) NULL COMMENT 'Staff/room/equipment resource',
 `status` VARCHAR(64) NULL COMMENT 'Staff/room/equipment resource',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_service_resources_business_id` (`business_id`),
  KEY `idx_service_resources_location_id` (`location_id`),
  KEY `idx_service_resources_status` (`status`),
  KEY `idx_service_resources_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `service_zones` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `jurisdiction_id` BIGINT NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `zone_type` VARCHAR(255) NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `area_id` BIGINT NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `name` VARCHAR(255) NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `code` VARCHAR(64) NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `status` VARCHAR(64) NULL COMMENT 'Fulfilment coverage zones (BD area/thana mapped initially)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_service_zones_jurisdiction_id` (`jurisdiction_id`),
  KEY `idx_service_zones_status` (`status`),
  KEY `idx_service_zones_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `settlement_accounts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Payee payout account',
 `business_id` BIGINT NULL COMMENT 'Payee payout account',
 `user_id` BIGINT NULL COMMENT 'Payee payout account',
 `carrier_id` BIGINT NULL COMMENT 'Payee payout account',
 `account_type` VARCHAR(255) NULL COMMENT 'Payee payout account',
 `account_ref` VARCHAR(255) NULL COMMENT 'Payee payout account',
 `verification_status` VARCHAR(255) NULL COMMENT 'Payee payout account',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_settlement_accounts_business_id` (`business_id`),
  KEY `idx_settlement_accounts_user_id` (`user_id`),
  KEY `idx_settlement_accounts_carrier_id` (`carrier_id`),
  KEY `idx_settlement_accounts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `settlement_lines` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `delivery_personnel_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `business_order_id` BIGINT NULL COMMENT 'Business-order core; finance references preserved',
 `line_type` VARCHAR(64) NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `direction` VARCHAR(64) NOT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `cod_cash_collection_id` BIGINT NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `settlement_line_key` VARCHAR(128) NULL COMMENT 'Approved finance semantics/equation preserved exactly (1A/2C/3A/4A)',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `channel_id` BIGINT NULL COMMENT 'Line channel dimension',
 `sale_payment_id` BIGINT NULL COMMENT 'Tender source reference provisional',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settlement_lines_line_key` (`settlement_line_key`),
  CONSTRAINT `chk_settlement_lines_1` CHECK ((business_settlement_id IS NULL) <> (delivery_personnel_settlement_id IS NULL)),
  CONSTRAINT `chk_settlement_lines_2` CHECK (direction IN ('CREDIT','DEBIT')),
  CONSTRAINT `chk_settlement_lines_3` CHECK (line_type IN ('ONLINE_SALES_CREDIT','COD_PROCEEDS_CREDIT','PLATFORM_COUPON_FUNDING_CREDIT','OWNER_DELIVERY_SHARE_CREDIT','COMMISSION_DEBIT','DM_DELIVERY_SHARE_DEBIT','DM_DELIVERY_PAYOUT_CREDIT','REFUND_DEBIT','COD_SHORTAGE_LIABILITY_DEBIT','GATEWAY_FEE_DEBIT','OTHER_CREDIT','OTHER_DEBIT')),
  CONSTRAINT `chk_settlement_lines_4` CHECK (line_type<>'COD_PROCEEDS_CREDIT' OR (direction='CREDIT' AND business_settlement_id IS NOT NULL AND cod_cash_collection_id IS NOT NULL)),
  CONSTRAINT `chk_settlement_lines_5` CHECK (line_type<>'DM_DELIVERY_PAYOUT_CREDIT' OR (direction='CREDIT' AND delivery_personnel_settlement_id IS NOT NULL)),
  KEY `idx_settlement_lines_business_settlement_id` (`business_settlement_id`),
  KEY `idx_settlement_lines_delivery_personnel_settlement_id` (`delivery_personnel_settlement_id`),
  KEY `idx_settlement_lines_business_order_id` (`business_order_id`),
  KEY `idx_settlement_lines_cod_cash_collection_id` (`cod_cash_collection_id`),
  KEY `idx_settlement_lines_channel_id` (`channel_id`),
  KEY `idx_settlement_lines_sale_payment_id` (`sale_payment_id`),
  KEY `idx_settlement_lines_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `settlement_payouts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `delivery_personnel_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `transaction_reference` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `paid_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PAID' COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settlement_payouts_idempotency_key` (`idempotency_key`),
  KEY `idx_settlement_payouts_business_settlement_id` (`business_settlement_id`),
  KEY `idx_settlement_payouts_delivery_personnel_settlement_id` (`delivery_personnel_settlement_id`),
  KEY `idx_settlement_payouts_status` (`status`),
  KEY `idx_settlement_payouts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `settlement_reversals` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `settlement_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `delivery_personnel_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `business_settlement_id` BIGINT NULL COMMENT 'Settlement parent renamed',
 `reversed_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversed_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `actor_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_settlement_reversals_1` CHECK ((delivery_personnel_settlement_id IS NULL) <> (business_settlement_id IS NULL)),
  KEY `idx_settlement_reversals_delivery_personnel_settlement_id` (`delivery_personnel_settlement_id`),
  KEY `idx_settlement_reversals_business_settlement_id` (`business_settlement_id`),
  KEY `idx_settlement_reversals_actor_user_id` (`actor_user_id`),
  KEY `idx_settlement_reversals_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `shipment_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Items/quantities in shipment',
 `shipment_id` BIGINT NULL COMMENT 'Items/quantities in shipment',
 `order_item_id` BIGINT NULL COMMENT 'Items/quantities in shipment',
 `quantity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Items/quantities in shipment',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_shipment_items_shipment_id` (`shipment_id`),
  KEY `idx_shipment_items_order_item_id` (`order_item_id`),
  KEY `idx_shipment_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `shipment_tracking_events` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carrier/internal tracking events',
 `shipment_id` BIGINT NULL COMMENT 'Carrier/internal tracking events',
 `carrier_event_id` BIGINT NULL COMMENT 'Carrier/internal tracking events',
 `event_type` VARCHAR(255) NULL COMMENT 'Carrier/internal tracking events',
 `occurred_at` DATETIME(6) NULL COMMENT 'Carrier/internal tracking events',
 `payload` TEXT NULL COMMENT 'Carrier/internal tracking events',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_shipment_tracking_events_shipment_id` (`shipment_id`),
  KEY `idx_shipment_tracking_events_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `shipments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Parcel/consignment internal or carrier',
 `fulfilment_id` BIGINT NULL COMMENT 'Parcel/consignment internal or carrier',
 `carrier_id` BIGINT NULL COMMENT 'Parcel/consignment internal or carrier',
 `carrier_service_id` BIGINT NULL COMMENT 'Parcel/consignment internal or carrier',
 `tracking_number` VARCHAR(255) NULL COMMENT 'Parcel/consignment internal or carrier',
 `status` VARCHAR(64) NULL COMMENT 'Parcel/consignment internal or carrier',
 `cod_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Parcel/consignment internal or carrier',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_shipments_fulfilment_id` (`fulfilment_id`),
  KEY `idx_shipments_carrier_id` (`carrier_id`),
  KEY `idx_shipments_carrier_service_id` (`carrier_service_id`),
  KEY `idx_shipments_status` (`status`),
  KEY `idx_shipments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staff_advance_repayments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `advance_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `salary_payment_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `repaid_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `method` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_advance_repayments_1` (`advance_id`, `salary_payment_id`),
  KEY `idx_staff_advance_repayments_advance_id` (`advance_id`),
  KEY `idx_staff_advance_repayments_salary_payment_id` (`salary_payment_id`),
  KEY `idx_staff_advance_repayments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staff_advances` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending payroll scope',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `requested_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `disbursed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `outstanding_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_staff_advances_user_id` (`user_id`),
  KEY `idx_staff_advances_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_staff_advances_employee_id` (`employee_id`),
  KEY `idx_staff_advances_status` (`status`),
  KEY `idx_staff_advances_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staff_incentives` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending payroll scope',
 `incentive_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_start` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `period_end` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `basis_note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `salary_payment_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_staff_incentives_user_id` (`user_id`),
  KEY `idx_staff_incentives_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_staff_incentives_salary_payment_id` (`salary_payment_id`),
  KEY `idx_staff_incentives_employee_id` (`employee_id`),
  KEY `idx_staff_incentives_status` (`status`),
  KEY `idx_staff_incentives_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staff_salary_payments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending payroll scope',
 `salary_month` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `gross_salary` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `incentive_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `advance_deduction` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `other_deduction` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `net_paid_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_reference` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `paid_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_salary_payments_idempotency_key` (`idempotency_key`),
  UNIQUE KEY `uk_salary_payments_1` (`user_id`, `salary_month`),
  UNIQUE KEY `uk_staff_salary_payments_business_idem` (`business_id`, `idempotency_key`),
  KEY `idx_staff_salary_payments_user_id` (`user_id`),
  KEY `idx_staff_salary_payments_employee_id` (`employee_id`),
  KEY `idx_staff_salary_payments_status` (`status`),
  KEY `idx_staff_salary_payments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staff_salary_structures` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Staff subject provisional pending payroll scope',
 `monthly_salary` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_from` DATE NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `effective_to` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `business_id` BIGINT NOT NULL COMMENT 'Tenant isolation EMP-2A (schema only; payroll activation deferred S2-08)',
 `employee_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_staff_salary_structures_user_id` (`user_id`),
  KEY `idx_staff_salary_structures_created_by_user_id` (`created_by_user_id`),
  KEY `idx_staff_salary_structures_employee_id` (`employee_id`),
  KEY `idx_staff_salary_structures_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_adjustment_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `stock_adjustment_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_delta` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `wac_snapshot` DECIMAL(14,4) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `loss_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_stock_adjustment_items_stock_adjustment_id` (`stock_adjustment_id`),
  KEY `idx_stock_adjustment_items_variant_id` (`variant_id`),
  KEY `idx_stock_adjustment_items_batch_id` (`batch_id`),
  KEY `idx_stock_adjustment_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_adjustments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `adjustment_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'PENDING' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `approved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `voided_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `void_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_stock_adjustments_location_id` (`location_id`),
  KEY `idx_stock_adjustments_created_by_user_id` (`created_by_user_id`),
  KEY `idx_stock_adjustments_approved_by_user_id` (`approved_by_user_id`),
  KEY `idx_stock_adjustments_status` (`status`),
  KEY `idx_stock_adjustments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_balances` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_on_hand` DECIMAL(12,3) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_reserved` DECIMAL(12,3) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `low_stock_threshold` DECIMAL(12,3) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reorder_level` DECIMAL(12,3) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
 `quantity_committed` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Committed stock state provisional',
 `quantity_damaged` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Damaged stock state provisional',
 `quantity_quarantine` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Quarantine stock state provisional',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_inventory_1` (`location_id`, `variant_id`),
  CONSTRAINT `chk_branch_inventory_1` CHECK (quantity_on_hand>=0),
  CONSTRAINT `chk_branch_inventory_2` CHECK (quantity_reserved>=0),
  KEY `idx_stock_balances_location_id` (`location_id`),
  KEY `idx_stock_balances_variant_id` (`variant_id`),
  KEY `idx_stock_balances_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_count_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Counted vs system quantity',
 `stock_count_id` BIGINT NULL COMMENT 'Counted vs system quantity',
 `variant_id` BIGINT NULL COMMENT 'Counted vs system quantity',
 `lot_id` BIGINT NULL COMMENT 'Counted vs system quantity',
 `serialised_unit_id` BIGINT NULL COMMENT 'Counted vs system quantity',
 `system_quantity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Counted vs system quantity',
 `counted_quantity` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Counted vs system quantity',
 `variance` VARCHAR(255) NULL COMMENT 'Counted vs system quantity',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_stock_count_items_variant_id` (`variant_id`),
  KEY `idx_stock_count_items_lot_id` (`lot_id`),
  KEY `idx_stock_count_items_serialised_unit_id` (`serialised_unit_id`),
  KEY `idx_stock_count_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_counts` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Stock count document',
 `location_id` BIGINT NULL COMMENT 'Stock count document',
 `count_type` VARCHAR(255) NULL COMMENT 'Stock count document',
 `status` VARCHAR(64) NULL COMMENT 'Stock count document',
 `started_at` DATETIME(6) NULL COMMENT 'Stock count document',
 `completed_at` DATETIME(6) NULL COMMENT 'Stock count document',
 `approved_by` VARCHAR(255) NULL COMMENT 'Stock count document',
 `approved_at` DATETIME(6) NULL COMMENT 'Stock count document',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_stock_counts_location_id` (`location_id`),
  KEY `idx_stock_counts_status` (`status`),
  KEY `idx_stock_counts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_lots` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `manufactured_at` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expiry_at` DATE NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_received` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity_remaining` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_acquisition_cost` DECIMAL(14,4) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `goods_receipt_item_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_product_batches_1` (`location_id`, `variant_id`, `batch_number`),
  KEY `idx_stock_lots_location_id` (`location_id`),
  KEY `idx_stock_lots_variant_id` (`variant_id`),
  KEY `idx_stock_lots_goods_receipt_item_id` (`goods_receipt_item_id`),
  KEY `idx_stock_lots_status` (`status`),
  KEY `idx_stock_lots_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_reservations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_order_id` BIGINT NOT NULL COMMENT 'Business-order core; finance references preserved',
 `order_item_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `released_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_stock_reservations_business_order_id` (`business_order_id`),
  KEY `idx_stock_reservations_order_item_id` (`order_item_id`),
  KEY `idx_stock_reservations_location_id` (`location_id`),
  KEY `idx_stock_reservations_variant_id` (`variant_id`),
  KEY `idx_stock_reservations_batch_id` (`batch_id`),
  KEY `idx_stock_reservations_status` (`status`),
  KEY `idx_stock_reservations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_transfer_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Transfer lines lot/serial',
 `transfer_id` BIGINT NULL COMMENT 'Transfer lines lot/serial',
 `variant_id` BIGINT NULL COMMENT 'Transfer lines lot/serial',
 `lot_id` BIGINT NULL COMMENT 'Transfer lines lot/serial',
 `serialised_unit_id` BIGINT NULL COMMENT 'Transfer lines lot/serial',
 `quantity_dispatched` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Transfer lines lot/serial',
 `quantity_received` DECIMAL(14,3) NOT NULL DEFAULT 0 COMMENT 'Transfer lines lot/serial',
 `variance` VARCHAR(255) NULL COMMENT 'Transfer lines lot/serial',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_stock_transfer_items_variant_id` (`variant_id`),
  KEY `idx_stock_transfer_items_lot_id` (`lot_id`),
  KEY `idx_stock_transfer_items_serialised_unit_id` (`serialised_unit_id`),
  KEY `idx_stock_transfer_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_transfers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Inter-location transfer document',
 `business_id` BIGINT NULL COMMENT 'Inter-location transfer document',
 `from_location_id` BIGINT NULL COMMENT 'Inter-location transfer document',
 `to_location_id` BIGINT NULL COMMENT 'Inter-location transfer document',
 `status` VARCHAR(64) NULL COMMENT 'Inter-location transfer document',
 `dispatched_at` DATETIME(6) NULL COMMENT 'Inter-location transfer document',
 `received_at` DATETIME(6) NULL COMMENT 'Inter-location transfer document',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_stock_transfers_business_id` (`business_id`),
  KEY `idx_stock_transfers_from_location_id` (`from_location_id`),
  KEY `idx_stock_transfers_to_location_id` (`to_location_id`),
  KEY `idx_stock_transfers_status` (`status`),
  KEY `idx_stock_transfers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `stock_valuation_balances` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `wac_unit_cost` DECIMAL(14,4) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_inventory_value` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `last_recalculated_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_branch_inventory_costs_1` (`location_id`, `variant_id`),
  KEY `idx_stock_valuation_balances_location_id` (`location_id`),
  KEY `idx_stock_valuation_balances_variant_id` (`variant_id`),
  KEY `idx_stock_valuation_balances_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `storefront_fulfilment_locations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Locations fulfilling a storefront',
 `storefront_id` BIGINT NULL COMMENT 'Locations fulfilling a storefront',
 `location_id` BIGINT NULL COMMENT 'Locations fulfilling a storefront',
 `priority` VARCHAR(255) NULL COMMENT 'Locations fulfilling a storefront',
 `status` VARCHAR(64) NULL COMMENT 'Locations fulfilling a storefront',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_storefront_fulfilment_locations_storefront_id` (`storefront_id`),
  KEY `idx_storefront_fulfilment_locations_location_id` (`location_id`),
  KEY `idx_storefront_fulfilment_locations_status` (`status`),
  KEY `idx_storefront_fulfilment_locations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `storefront_status_history` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Storefront status audit',
 `storefront_id` BIGINT NULL COMMENT 'Storefront status audit',
 `from` VARCHAR(255) NULL COMMENT 'Storefront status audit',
 `to_status` VARCHAR(255) NULL COMMENT 'Storefront status audit',
 `reason` TEXT NULL COMMENT 'Storefront status audit',
 `changed_by` VARCHAR(255) NULL COMMENT 'Storefront status audit',
 `changed_at` DATETIME(6) NULL COMMENT 'Storefront status audit',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_storefront_status_history_storefront_id` (`storefront_id`),
  KEY `idx_storefront_status_history_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `storefronts` (
 `slug` VARCHAR(64) NULL COMMENT 'Online storefront slug; business slug if needed is a new column',
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Online store identity',
 `business_id` BIGINT NULL COMMENT 'Online store identity',
 `name` VARCHAR(255) NULL COMMENT 'Online store identity',
 `description` TEXT NULL COMMENT 'Online store identity',
 `branding` VARCHAR(255) NULL COMMENT 'Online store identity',
 `status` VARCHAR(64) NULL COMMENT 'Online store identity',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
 `deleted_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
 `display_name` VARCHAR(255) NULL COMMENT 'Stage 2 decision-driven',
 `logo_url` VARCHAR(512) NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_storefronts_slug` (`slug`),
  KEY `idx_storefronts_business_id` (`business_id`),
  KEY `idx_storefronts_status` (`status`),
  KEY `idx_storefronts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_ledger_entries` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `entry_type` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `debit_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `credit_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `balance_after` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reference_type` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reference_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reversal_of_entry_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `occurred_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_supplier_ledger_entries_supplier_id` (`supplier_id`),
  KEY `idx_supplier_ledger_entries_reversal_of_entry_id` (`reversal_of_entry_id`),
  KEY `idx_supplier_ledger_entries_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_payment_allocations` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_payment_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `purchase_bill_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `allocated_amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_supplier_payment_allocations_1` (`supplier_payment_id`, `purchase_bill_id`),
  KEY `idx_supplier_payment_allocations_supplier_payment_id` (`supplier_payment_id`),
  KEY `idx_supplier_payment_allocations_purchase_bill_id` (`purchase_bill_id`),
  KEY `idx_supplier_payment_allocations_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_payments` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `amount` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `payment_method` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `transaction_reference` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `paid_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `note` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `idempotency_key` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_supplier_payments_idempotency_key` (`idempotency_key`),
  KEY `idx_supplier_payments_supplier_id` (`supplier_id`),
  KEY `idx_supplier_payments_business_id` (`business_id`),
  KEY `idx_supplier_payments_created_by_user_id` (`created_by_user_id`),
  KEY `idx_supplier_payments_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_products` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_sku` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `last_purchase_price` DECIMAL(14,2) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_preferred` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_supplier_products_1` (`supplier_id`, `variant_id`),
  KEY `idx_supplier_products_supplier_id` (`supplier_id`),
  KEY `idx_supplier_products_variant_id` (`variant_id`),
  KEY `idx_supplier_products_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_return_items` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `supplier_return_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `variant_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `batch_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `quantity` DECIMAL(12,3) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `unit_cost_snapshot` DECIMAL(14,4) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `line_total` DECIMAL(14,2) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_supplier_return_items_supplier_return_id` (`supplier_return_id`),
  KEY `idx_supplier_return_items_variant_id` (`variant_id`),
  KEY `idx_supplier_return_items_batch_id` (`batch_id`),
  KEY `idx_supplier_return_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `supplier_returns` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `location_id` BIGINT NOT NULL COMMENT 'Branch becomes typed location; capability coherence required',
 `supplier_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `return_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reason` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `total_amount` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'COMPLETED' COMMENT 'Carried forward; see entity note for scope generalisation',
 `returned_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_supplier_returns_return_number` (`return_number`),
  KEY `idx_supplier_returns_business_id` (`business_id`),
  KEY `idx_supplier_returns_location_id` (`location_id`),
  KEY `idx_supplier_returns_supplier_id` (`supplier_id`),
  KEY `idx_supplier_returns_status` (`status`),
  KEY `idx_supplier_returns_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `suppliers` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `business_id` BIGINT NOT NULL COMMENT 'Shop scope becomes business scope',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `contact_person` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `mobile` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `email` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `address` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `opening_balance` DECIMAL(14,2) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_suppliers_business_id` (`business_id`),
  KEY `idx_suppliers_status` (`status`),
  KEY `idx_suppliers_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `support_ticket_messages` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `support_ticket_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `sender_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `message` TEXT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `attachment_url` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_internal_note` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `sent_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  KEY `idx_support_ticket_messages_support_ticket_id` (`support_ticket_id`),
  KEY `idx_support_ticket_messages_sender_user_id` (`sender_user_id`),
  KEY `idx_support_ticket_messages_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `support_tickets` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `ticket_number` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_by_user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `category` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `subject` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `description` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `related_sales_order_id` BIGINT NULL COMMENT 'Sales-order core',
 `assigned_to_user_id` BIGINT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `priority` VARCHAR(64) NOT NULL DEFAULT 'NORMAL' COMMENT 'Carried forward; see entity note for scope generalisation',
 `status` VARCHAR(64) NOT NULL DEFAULT 'OPEN' COMMENT 'Carried forward; see entity note for scope generalisation',
 `sla_due_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `first_response_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `resolved_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `reopened_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `closed_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_support_tickets_ticket_number` (`ticket_number`),
  KEY `idx_support_tickets_created_by_user_id` (`created_by_user_id`),
  KEY `idx_support_tickets_related_sales_order_id` (`related_sales_order_id`),
  KEY `idx_support_tickets_assigned_to_user_id` (`assigned_to_user_id`),
  KEY `idx_support_tickets_status` (`status`),
  KEY `idx_support_tickets_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tax_classes` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Tax classification structure only',
 `code` VARCHAR(64) NULL COMMENT 'Tax classification structure only',
 `name` VARCHAR(255) NULL COMMENT 'Tax classification structure only',
 `status` VARCHAR(64) NULL COMMENT 'Tax classification structure only',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_tax_classes_status` (`status`),
  KEY `idx_tax_classes_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tax_rates` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Configured effective-dated tax rates; no rates invented',
 `tax_class_id` BIGINT NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `jurisdiction_id` BIGINT NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `rate_percent` DECIMAL(7,4) NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `effective_from` DATETIME(6) NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `effective_to` DATETIME(6) NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `status` VARCHAR(64) NULL COMMENT 'Configured effective-dated tax rates; no rates invented',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_tax_rates_tax_class_id` (`tax_class_id`),
  KEY `idx_tax_rates_jurisdiction_id` (`jurisdiction_id`),
  KEY `idx_tax_rates_status` (`status`),
  KEY `idx_tax_rates_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `two_factor_settings` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `method` VARCHAR(64) NOT NULL DEFAULT 'EMAIL_OTP' COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_enabled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `is_mandatory` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Carried forward; see entity note for scope generalisation',
 `enabled_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_two_factor_settings_user_id` (`user_id`),
  KEY `idx_two_factor_settings_user_id` (`user_id`),
  KEY `idx_two_factor_settings_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `units_of_measure` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `code` VARCHAR(64) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `dimension_code` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Dimension/base-unit model unresolved in detail',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_units_of_measure_code` (`code`),
  KEY `idx_units_of_measure_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_permission_overrides` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Per-user permission exceptions (optional)',
 `user_id` BIGINT NULL COMMENT 'Per-user permission exceptions (optional)',
 `permission_category_id` BIGINT NULL COMMENT 'Per-user permission exceptions (optional)',
 `permission_action_id` BIGINT NULL COMMENT 'Per-user permission exceptions (optional)',
 `scope_type` VARCHAR(64) NULL COMMENT 'Per-user permission exceptions (optional)',
 `business_id` BIGINT NULL COMMENT 'Per-user permission exceptions (optional)',
 `location_id` BIGINT NULL COMMENT 'Per-user permission exceptions (optional)',
 `grant_or_deny` VARCHAR(255) NULL COMMENT 'Per-user permission exceptions (optional)',
 `expires_at` DATETIME(6) NULL COMMENT 'Per-user permission exceptions (optional)',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
 `granted_by_user_id` BIGINT NULL COMMENT 'Stage 2 decision-driven',
 `revoked_at` DATETIME(6) NULL COMMENT 'Stage 2 decision-driven',
 `revoked_by_user_id` BIGINT NULL COMMENT 'Stage 2 decision-driven',
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_user_perm_override_scope` CHECK ((scope_type='PLATFORM') OR (scope_type='BUSINESS' AND business_id IS NOT NULL) OR (scope_type='LOCATION' AND business_id IS NOT NULL AND location_id IS NOT NULL)),
  KEY `idx_user_permission_overrides_user_id` (`user_id`),
  KEY `idx_user_permission_overrides_permission_category_id` (`permission_category_id`),
  KEY `idx_user_permission_overrides_permission_action_id` (`permission_action_id`),
  KEY `idx_user_permission_overrides_business_id` (`business_id`),
  KEY `idx_user_permission_overrides_granted_by_user_id` (`granted_by_user_id`),
  KEY `idx_user_permission_overrides_revoked_by_user_id` (`revoked_by_user_id`),
  KEY `idx_user_permission_overrides_location_id` (`location_id`),
  KEY `idx_user_permission_overrides_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_sessions` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `user_id` BIGINT NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `token_hash` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `device_info` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `ip_address` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `expires_at` DATETIME(6) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `revoked_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `last_seen_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_sessions_token_hash` (`token_hash`),
  KEY `idx_user_sessions_user_id` (`user_id`),
  KEY `idx_user_sessions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Carried forward; see entity note for scope generalisation',
 `full_name` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `mobile` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `email` VARCHAR(255) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `username` VARCHAR(64) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `password_hash` VARCHAR(255) NOT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `account_status` VARCHAR(64) NOT NULL DEFAULT 'ACTIVE' COMMENT 'Carried forward; see entity note for scope generalisation',
 `preferred_language` VARCHAR(64) NOT NULL DEFAULT 'bn' COMMENT 'Carried forward; see entity note for scope generalisation',
 `last_login_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `suspended_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `suspension_reason` TEXT NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `deactivated_at` DATETIME(6) NULL COMMENT 'Carried forward; see entity note for scope generalisation',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic-lock column retained',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic-lock column retained',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_mobile` (`mobile`),
  UNIQUE KEY `uk_users_email` (`email`),
  UNIQUE KEY `uk_users_username` (`username`),
  KEY `idx_users_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `variant_attribute_values` (
 `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Variant-defining option combination',
 `variant_id` BIGINT NULL COMMENT 'Variant-defining option combination',
 `attribute_definition_id` BIGINT NULL COMMENT 'Variant-defining option combination',
 `option_id` BIGINT NULL COMMENT 'Variant-defining option combination',
 `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT 'Audit/optimistic lock',
 `version` INT NOT NULL DEFAULT 0 COMMENT 'Audit/optimistic lock',
  PRIMARY KEY (`id`),
  KEY `idx_variant_attribute_values_variant_id` (`variant_id`),
  KEY `idx_variant_attribute_values_attribute_definition_id` (`attribute_definition_id`),
  KEY `idx_variant_attribute_values_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Foreign keys (dependency-safe: added after all tables)
ALTER TABLE `account_status_history` ADD CONSTRAINT `fk_account_status_history_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `account_status_history` ADD CONSTRAINT `fk_account_status_history_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `age_verification_events` ADD CONSTRAINT `fk_age_verification_events_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `age_verification_events` ADD CONSTRAINT `fk_age_verification_events_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `age_verification_events` ADD CONSTRAINT `fk_age_verification_events_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `approval_policies` ADD CONSTRAINT `fk_approval_policies_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `approval_policies` ADD CONSTRAINT `fk_approval_policies_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `approval_policies` ADD CONSTRAINT `fk_approval_policies_sensitive_action_config_id` FOREIGN KEY (`sensitive_action_config_id`) REFERENCES `scoped_configurations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `areas` ADD CONSTRAINT `fk_areas_district_id` FOREIGN KEY (`district_id`) REFERENCES `districts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_attachment_id` FOREIGN KEY (`attachment_id`) REFERENCES `attachments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_business_licence_id` FOREIGN KEY (`business_licence_id`) REFERENCES `business_licences` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_employee_id` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachment_owners` ADD CONSTRAINT `fk_attachment_owners_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attachments` ADD CONSTRAINT `fk_attachments_uploaded_by_user_id` FOREIGN KEY (`uploaded_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attendance_records` ADD CONSTRAINT `fk_attendance_records_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attendance_records` ADD CONSTRAINT `fk_attendance_records_marked_by_user_id` FOREIGN KEY (`marked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attendance_records` ADD CONSTRAINT `fk_attendance_records_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attribute_definitions` ADD CONSTRAINT `fk_attribute_definitions_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `attribute_options` ADD CONSTRAINT `fk_attribute_options_attribute_definition_id` FOREIGN KEY (`attribute_definition_id`) REFERENCES `attribute_definitions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_pos_terminal_id` FOREIGN KEY (`pos_terminal_id`) REFERENCES `pos_terminals` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `backup_restore_logs` ADD CONSTRAINT `fk_backup_restore_logs_backup_id` FOREIGN KEY (`backup_id`) REFERENCES `backups` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `backup_restore_logs` ADD CONSTRAINT `fk_backup_restore_logs_restored_by_user_id` FOREIGN KEY (`restored_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `bundle_components` ADD CONSTRAINT `fk_bundle_components_component_variant_id` FOREIGN KEY (`component_variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `bundle_components` ADD CONSTRAINT `fk_bundle_components_uom_id` FOREIGN KEY (`uom_id`) REFERENCES `units_of_measure` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_channel_configs` ADD CONSTRAINT `fk_business_channel_configs_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_channel_configs` ADD CONSTRAINT `fk_business_channel_configs_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_channel_configs` ADD CONSTRAINT `fk_business_channel_configs_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_channel_configs` ADD CONSTRAINT `fk_business_channel_configs_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_licences` ADD CONSTRAINT `fk_business_licences_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_licences` ADD CONSTRAINT `fk_business_licences_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_memberships` ADD CONSTRAINT `fk_business_memberships_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_memberships` ADD CONSTRAINT `fk_business_memberships_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_order_status_history` ADD CONSTRAINT `fk_business_order_status_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_order_status_history` ADD CONSTRAINT `fk_business_order_status_history_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_commission_rule_id` FOREIGN KEY (`commission_rule_id`) REFERENCES `commission_rules` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_currency_code` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_delivery_promo_rule_id` FOREIGN KEY (`delivery_promo_rule_id`) REFERENCES `delivery_promo_rules` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_fulfilment_location_id` FOREIGN KEY (`fulfilment_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_marketplace_participation_id` FOREIGN KEY (`marketplace_participation_id`) REFERENCES `marketplace_participations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_owner_user_id` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_reviewed_by_user_id` FOREIGN KEY (`reviewed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_business_owner_user_id` FOREIGN KEY (`business_owner_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_marketplace_participation_id` FOREIGN KEY (`marketplace_participation_id`) REFERENCES `marketplace_participations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_processed_by_user_id` FOREIGN KEY (`processed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_status_history` ADD CONSTRAINT `fk_business_status_history_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_status_history` ADD CONSTRAINT `fk_business_status_history_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `businesses` ADD CONSTRAINT `fk_businesses_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `businesses` ADD CONSTRAINT `fk_businesses_currency_code` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `businesses` ADD CONSTRAINT `fk_businesses_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `carrier_cod_remittances` ADD CONSTRAINT `fk_carrier_cod_remittances_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `carrier_services` ADD CONSTRAINT `fk_carrier_services_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `carriers` ADD CONSTRAINT `fk_carriers_settlement_account_id` FOREIGN KEY (`settlement_account_id`) REFERENCES `settlement_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cart_items` ADD CONSTRAINT `fk_cart_items_cart_id` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cart_items` ADD CONSTRAINT `fk_cart_items_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cart_items` ADD CONSTRAINT `fk_cart_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `carts` ADD CONSTRAINT `fk_carts_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_counts` ADD CONSTRAINT `fk_cash_counts_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_custody_points` ADD CONSTRAINT `fk_cash_custody_points_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_custody_points` ADD CONSTRAINT `fk_cash_custody_points_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_custody_points` ADD CONSTRAINT `fk_cash_custody_points_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_drawer_movements` ADD CONSTRAINT `fk_cash_drawer_movements_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_drawer_movements` ADD CONSTRAINT `fk_cash_drawer_movements_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cash_drawers` ADD CONSTRAINT `fk_cash_drawers_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_attribute_assignments` ADD CONSTRAINT `fk_category_attribute_assignments_attribute_definition_id` FOREIGN KEY (`attribute_definition_id`) REFERENCES `attribute_definitions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_attribute_assignments` ADD CONSTRAINT `fk_category_attribute_assignments_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_compliance_rules` ADD CONSTRAINT `fk_category_compliance_rules_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_compliance_rules` ADD CONSTRAINT `fk_category_compliance_rules_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `channel_product_listings` ADD CONSTRAINT `fk_channel_product_listings_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `channel_product_listings` ADD CONSTRAINT `fk_channel_product_listings_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `channel_product_listings` ADD CONSTRAINT `fk_channel_product_listings_price_list_id` FOREIGN KEY (`price_list_id`) REFERENCES `price_lists` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `channel_product_listings` ADD CONSTRAINT `fk_channel_product_listings_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `channel_product_listings` ADD CONSTRAINT `fk_channel_product_listings_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_collections` ADD CONSTRAINT `fk_cod_cash_collections_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_collections` ADD CONSTRAINT `fk_cod_cash_collections_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_custody` ADD CONSTRAINT `fk_cod_cash_custody_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_custody` ADD CONSTRAINT `fk_cod_cash_custody_last_handover_id` FOREIGN KEY (`last_handover_id`) REFERENCES `cod_cash_handovers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_custody_history` ADD CONSTRAINT `fk_cod_cash_custody_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_custody_history` ADD CONSTRAINT `fk_cod_cash_custody_history_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_handovers` ADD CONSTRAINT `fk_cod_cash_handovers_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_handovers` ADD CONSTRAINT `fk_cod_cash_handovers_collection_point_location_id` FOREIGN KEY (`collection_point_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_cash_handovers` ADD CONSTRAINT `fk_cod_cash_handovers_receiver_confirmed_by_user_id` FOREIGN KEY (`receiver_confirmed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_reconciliation_items` ADD CONSTRAINT `fk_cod_reconciliation_items_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_reconciliation_items` ADD CONSTRAINT `fk_cod_reconciliation_items_cod_reconciliation_id` FOREIGN KEY (`cod_reconciliation_id`) REFERENCES `cod_reconciliations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_reconciliations` ADD CONSTRAINT `fk_cod_reconciliations_collection_point_location_id` FOREIGN KEY (`collection_point_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_reconciliations` ADD CONSTRAINT `fk_cod_reconciliations_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_reconciliations` ADD CONSTRAINT `fk_cod_reconciliations_performed_by_user_id` FOREIGN KEY (`performed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_shortage_liabilities` ADD CONSTRAINT `fk_cod_shortage_liabilities_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `cod_shortage_liabilities` ADD CONSTRAINT `fk_cod_shortage_liabilities_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `commission_rules` ADD CONSTRAINT `fk_commission_rules_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `commission_rules` ADD CONSTRAINT `fk_commission_rules_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `commission_rules` ADD CONSTRAINT `fk_commission_rules_participation_id` FOREIGN KEY (`participation_id`) REFERENCES `marketplace_participations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaint_replies` ADD CONSTRAINT `fk_complaint_replies_complaint_id` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaint_replies` ADD CONSTRAINT `fk_complaint_replies_sender_user_id` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaints` ADD CONSTRAINT `fk_complaints_assigned_to_user_id` FOREIGN KEY (`assigned_to_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaints` ADD CONSTRAINT `fk_complaints_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaints` ADD CONSTRAINT `fk_complaints_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaints` ADD CONSTRAINT `fk_complaints_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `complaints` ADD CONSTRAINT `fk_complaints_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `fk_coupon_redemptions_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `fk_coupon_redemptions_coupon_id` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `fk_coupon_redemptions_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `fk_coupon_redemptions_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_reversals` ADD CONSTRAINT `fk_coupon_reversals_coupon_redemption_id` FOREIGN KEY (`coupon_redemption_id`) REFERENCES `coupon_redemptions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_reversals` ADD CONSTRAINT `fk_coupon_reversals_refund_id` FOREIGN KEY (`refund_id`) REFERENCES `refunds` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_scopes` ADD CONSTRAINT `fk_coupon_scopes_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_scopes` ADD CONSTRAINT `fk_coupon_scopes_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_scopes` ADD CONSTRAINT `fk_coupon_scopes_coupon_id` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_scopes` ADD CONSTRAINT `fk_coupon_scopes_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupon_scopes` ADD CONSTRAINT `fk_coupon_scopes_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupons` ADD CONSTRAINT `fk_coupons_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupons` ADD CONSTRAINT `fk_coupons_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupons` ADD CONSTRAINT `fk_coupons_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `coupons` ADD CONSTRAINT `fk_coupons_owner_business_id` FOREIGN KEY (`owner_business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `customer_addresses` ADD CONSTRAINT `fk_customer_addresses_area_id` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `customer_addresses` ADD CONSTRAINT `fk_customer_addresses_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `customers` ADD CONSTRAINT `fk_customers_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_availability_history` ADD CONSTRAINT `fk_delivery_personnel_availability_history_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_availability_history` ADD CONSTRAINT `fk_delivery_personnel_availability_history_delivery_personnel_us` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_documents` ADD CONSTRAINT `fk_delivery_personnel_documents_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_documents` ADD CONSTRAINT `fk_delivery_personnel_documents_verified_by_user_id` FOREIGN KEY (`verified_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_location_assignments` ADD CONSTRAINT `fk_delivery_personnel_location_assignments_delivery_personnel_us` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_location_assignments` ADD CONSTRAINT `fk_delivery_personnel_location_assignments_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_profiles` ADD CONSTRAINT `fk_delivery_personnel_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_profiles` ADD CONSTRAINT `fk_delivery_personnel_profiles_verified_by_user_id` FOREIGN KEY (`verified_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_service_zones` ADD CONSTRAINT `fk_delivery_personnel_service_zones_assigned_by_user_id` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_service_zones` ADD CONSTRAINT `fk_delivery_personnel_service_zones_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_service_zones` ADD CONSTRAINT `fk_delivery_personnel_service_zones_service_zone_id` FOREIGN KEY (`service_zone_id`) REFERENCES `areas` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_settlements` ADD CONSTRAINT `fk_delivery_personnel_settlements_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_personnel_settlements` ADD CONSTRAINT `fk_delivery_personnel_settlements_processed_by_user_id` FOREIGN KEY (`processed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_promo_rules` ADD CONSTRAINT `fk_delivery_promo_rules_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_promo_rules` ADD CONSTRAINT `fk_delivery_promo_rules_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_promo_rules` ADD CONSTRAINT `fk_delivery_promo_rules_coupon_id` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_promo_rules` ADD CONSTRAINT `fk_delivery_promo_rules_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_promo_rules` ADD CONSTRAINT `fk_delivery_promo_rules_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_rate_rules` ADD CONSTRAINT `fk_delivery_rate_rules_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_rate_rules` ADD CONSTRAINT `fk_delivery_rate_rules_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `delivery_rate_rules` ADD CONSTRAINT `fk_delivery_rate_rules_service_zone_id` FOREIGN KEY (`service_zone_id`) REFERENCES `areas` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `digital_entitlements` ADD CONSTRAINT `fk_digital_entitlements_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `digital_entitlements` ADD CONSTRAINT `fk_digital_entitlements_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `digital_product_assets` ADD CONSTRAINT `fk_digital_product_assets_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `districts` ADD CONSTRAINT `fk_districts_division_id` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employee_invitations` ADD CONSTRAINT `fk_employee_invitations_accepted_by_user_id` FOREIGN KEY (`accepted_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employee_invitations` ADD CONSTRAINT `fk_employee_invitations_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employee_invitations` ADD CONSTRAINT `fk_employee_invitations_invited_by_user_id` FOREIGN KEY (`invited_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employee_invitations` ADD CONSTRAINT `fk_employee_invitations_location_id` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employee_invitations` ADD CONSTRAINT `fk_employee_invitations_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employees` ADD CONSTRAINT `fk_employees_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employees` ADD CONSTRAINT `fk_employees_membership_id` FOREIGN KEY (`membership_id`, `business_id`, `user_id`) REFERENCES `business_memberships` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employees` ADD CONSTRAINT `fk_employees_primary_location_id` FOREIGN KEY (`primary_location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `employees` ADD CONSTRAINT `fk_employees_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `exchange_requests` ADD CONSTRAINT `fk_exchange_requests_new_variant_id` FOREIGN KEY (`new_variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `exchange_requests` ADD CONSTRAINT `fk_exchange_requests_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_payment_method_id` FOREIGN KEY (`payment_method_id`) REFERENCES `payment_methods` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_performed_by_user_id` FOREIGN KEY (`performed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_pos_terminal_id` FOREIGN KEY (`pos_terminal_id`) REFERENCES `pos_terminals` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignment_history` ADD CONSTRAINT `fk_fulfilment_assignment_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignment_history` ADD CONSTRAINT `fk_fulfilment_assignment_history_delivery_assignment_id` FOREIGN KEY (`delivery_assignment_id`) REFERENCES `fulfilment_assignments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignment_history` ADD CONSTRAINT `fk_fulfilment_assignment_history_from_dm_user_id` FOREIGN KEY (`from_dm_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignment_history` ADD CONSTRAINT `fk_fulfilment_assignment_history_to_dm_user_id` FOREIGN KEY (`to_dm_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignments` ADD CONSTRAINT `fk_fulfilment_assignments_assigned_by_user_id` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignments` ADD CONSTRAINT `fk_fulfilment_assignments_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignments` ADD CONSTRAINT `fk_fulfilment_assignments_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignments` ADD CONSTRAINT `fk_fulfilment_assignments_fulfilment_id` FOREIGN KEY (`fulfilment_id`) REFERENCES `fulfilments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilment_assignments` ADD CONSTRAINT `fk_fulfilment_assignments_shipment_id` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilments` ADD CONSTRAINT `fk_fulfilments_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `fulfilments` ADD CONSTRAINT `fk_fulfilments_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `gateway_fee_refunds` ADD CONSTRAINT `fk_gateway_fee_refunds_refund_id` FOREIGN KEY (`refund_id`) REFERENCES `refunds` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `gateway_fee_refunds` ADD CONSTRAINT `fk_gateway_fee_refunds_sale_payment_id` FOREIGN KEY (`sale_payment_id`) REFERENCES `sale_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipt_items` ADD CONSTRAINT `fk_goods_receipt_items_goods_receipt_id` FOREIGN KEY (`goods_receipt_id`) REFERENCES `goods_receipts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipt_items` ADD CONSTRAINT `fk_goods_receipt_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_purchase_order_id` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_received_by_user_id` FOREIGN KEY (`received_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `held_sales` ADD CONSTRAINT `fk_held_sales_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_locations` ADD CONSTRAINT `fk_inventory_locations_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_batch_id` FOREIGN KEY (`batch_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_from_location_id` FOREIGN KEY (`from_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_serialised_unit_id` FOREIGN KEY (`serialised_unit_id`) REFERENCES `serialised_units` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_to_location_id` FOREIGN KEY (`to_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_movements` ADD CONSTRAINT `fk_inventory_movements_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `inventory_valuation_snapshots` ADD CONSTRAINT `fk_inventory_valuation_snapshots_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `leave_balances` ADD CONSTRAINT `fk_leave_balances_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `leave_balances` ADD CONSTRAINT `fk_leave_balances_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `leave_requests` ADD CONSTRAINT `fk_leave_requests_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `leave_requests` ADD CONSTRAINT `fk_leave_requests_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `leave_requests` ADD CONSTRAINT `fk_leave_requests_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_capabilities` ADD CONSTRAINT `fk_location_capabilities_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignment_history` ADD CONSTRAINT `fk_location_manager_assignment_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignment_history` ADD CONSTRAINT `fk_location_manager_assignment_history_branch_manager_assignment` FOREIGN KEY (`branch_manager_assignment_id`) REFERENCES `location_manager_assignments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignments` ADD CONSTRAINT `fk_location_manager_assignments_assigned_by_user_id` FOREIGN KEY (`assigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignments` ADD CONSTRAINT `fk_location_manager_assignments_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignments` ADD CONSTRAINT `fk_location_manager_assignments_manager_user_id` FOREIGN KEY (`manager_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_manager_assignments` ADD CONSTRAINT `fk_location_manager_assignments_revoked_by_user_id` FOREIGN KEY (`revoked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_service_zones` ADD CONSTRAINT `fk_location_service_zones_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_service_zones` ADD CONSTRAINT `fk_location_service_zones_service_zone_id` FOREIGN KEY (`service_zone_id`) REFERENCES `areas` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_status_history` ADD CONSTRAINT `fk_location_status_history_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `location_status_history` ADD CONSTRAINT `fk_location_status_history_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `locations` ADD CONSTRAINT `fk_locations_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `locations` ADD CONSTRAINT `fk_locations_area_id` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `locations` ADD CONSTRAINT `fk_locations_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `locations` ADD CONSTRAINT `fk_locations_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `login_attempts` ADD CONSTRAINT `fk_login_attempts_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `marketplace_participation_status_history` ADD CONSTRAINT `fk_marketplace_participation_status_history_participation_id` FOREIGN KEY (`participation_id`) REFERENCES `marketplace_participations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `marketplace_participations` ADD CONSTRAINT `fk_marketplace_participations_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `marketplace_participations` ADD CONSTRAINT `fk_marketplace_participations_settlement_account_id` FOREIGN KEY (`settlement_account_id`) REFERENCES `settlement_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `minimum_order_config_histories` ADD CONSTRAINT `fk_minimum_order_config_histories_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `minimum_order_config_histories` ADD CONSTRAINT `fk_minimum_order_config_histories_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `notification_attempts` ADD CONSTRAINT `fk_notification_attempts_notification_id` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `notification_preferences` ADD CONSTRAINT `fk_notification_preferences_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `notifications` ADD CONSTRAINT `fk_notifications_recipient_user_id` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `offline_sync_events` ADD CONSTRAINT `fk_offline_sync_events_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expense_categories` ADD CONSTRAINT `fk_operating_expense_categories_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expense_history` ADD CONSTRAINT `fk_operating_expense_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expense_history` ADD CONSTRAINT `fk_operating_expense_history_operating_expense_id` FOREIGN KEY (`operating_expense_id`) REFERENCES `operating_expenses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_category_id` FOREIGN KEY (`category_id`) REFERENCES `operating_expense_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_voided_by_user_id` FOREIGN KEY (`voided_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operational_alerts` ADD CONSTRAINT `fk_operational_alerts_acknowledged_by_user_id` FOREIGN KEY (`acknowledged_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_cancellations` ADD CONSTRAINT `fk_order_cancellations_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_cancellations` ADD CONSTRAINT `fk_order_cancellations_decided_by_user_id` FOREIGN KEY (`decided_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_cancellations` ADD CONSTRAINT `fk_order_cancellations_requested_by_user_id` FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_item_allocations` ADD CONSTRAINT `fk_order_item_allocations_lot_id` FOREIGN KEY (`lot_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_item_allocations` ADD CONSTRAINT `fk_order_item_allocations_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_item_allocations` ADD CONSTRAINT `fk_order_item_allocations_serialised_unit_id` FOREIGN KEY (`serialised_unit_id`) REFERENCES `serialised_units` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_items` ADD CONSTRAINT `fk_order_items_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_items` ADD CONSTRAINT `fk_order_items_coupon_redemption_id` FOREIGN KEY (`coupon_redemption_id`) REFERENCES `coupon_redemptions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_items` ADD CONSTRAINT `fk_order_items_uom_id` FOREIGN KEY (`uom_id`) REFERENCES `units_of_measure` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_items` ADD CONSTRAINT `fk_order_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_tax_lines` ADD CONSTRAINT `fk_order_tax_lines_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_tax_lines` ADD CONSTRAINT `fk_order_tax_lines_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `order_tax_lines` ADD CONSTRAINT `fk_order_tax_lines_tax_class_id` FOREIGN KEY (`tax_class_id`) REFERENCES `tax_classes` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `otp_verifications` ADD CONSTRAINT `fk_otp_verifications_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `password_reset_tokens` ADD CONSTRAINT `fk_password_reset_tokens_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `payment_allocations` ADD CONSTRAINT `fk_payment_allocations_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `payment_allocations` ADD CONSTRAINT `fk_payment_allocations_sale_payment_id` FOREIGN KEY (`sale_payment_id`) REFERENCES `sale_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `payment_attempts` ADD CONSTRAINT `fk_payment_attempts_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `payment_webhook_events` ADD CONSTRAINT `fk_payment_webhook_events_sale_payment_id` FOREIGN KEY (`sale_payment_id`) REFERENCES `sale_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `permission_change_logs` ADD CONSTRAINT `fk_permission_change_logs_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `permission_change_logs` ADD CONSTRAINT `fk_permission_change_logs_permission_action_id` FOREIGN KEY (`permission_action_id`) REFERENCES `permission_actions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `permission_change_logs` ADD CONSTRAINT `fk_permission_change_logs_permission_category_id` FOREIGN KEY (`permission_category_id`) REFERENCES `permission_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `permission_change_logs` ADD CONSTRAINT `fk_permission_change_logs_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pickup_details` ADD CONSTRAINT `fk_pickup_details_fulfilment_id` FOREIGN KEY (`fulfilment_id`) REFERENCES `fulfilments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `platform_staff_profiles` ADD CONSTRAINT `fk_platform_staff_profiles_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_cash_reconciliations` ADD CONSTRAINT `fk_pos_cash_reconciliations_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_receipts` ADD CONSTRAINT `fk_pos_receipts_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_sessions` ADD CONSTRAINT `fk_pos_sessions_cashier_user_id` FOREIGN KEY (`cashier_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_sessions` ADD CONSTRAINT `fk_pos_sessions_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_terminal_assignments` ADD CONSTRAINT `fk_pos_terminal_assignments_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_terminals` ADD CONSTRAINT `fk_pos_terminals_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_list_items` ADD CONSTRAINT `fk_price_list_items_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_list_items` ADD CONSTRAINT `fk_price_list_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_lists` ADD CONSTRAINT `fk_price_lists_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_lists` ADD CONSTRAINT `fk_price_lists_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_lists` ADD CONSTRAINT `fk_price_lists_currency_code` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_lists` ADD CONSTRAINT `fk_price_lists_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `price_lists` ADD CONSTRAINT `fk_price_lists_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_attribute_values` ADD CONSTRAINT `fk_product_attribute_values_attribute_definition_id` FOREIGN KEY (`attribute_definition_id`) REFERENCES `attribute_definitions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_attribute_values` ADD CONSTRAINT `fk_product_attribute_values_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_categories` ADD CONSTRAINT `fk_product_categories_parent_id` FOREIGN KEY (`parent_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_compliance_approvals` ADD CONSTRAINT `fk_product_compliance_approvals_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_identifiers` ADD CONSTRAINT `fk_product_identifiers_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_media` ADD CONSTRAINT `fk_product_media_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_media` ADD CONSTRAINT `fk_product_media_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_uom_conversions` ADD CONSTRAINT `fk_product_uom_conversions_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_variants` ADD CONSTRAINT `fk_product_variants_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_variants` ADD CONSTRAINT `fk_product_variants_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_brand_id` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_product_type_id` FOREIGN KEY (`product_type_id`) REFERENCES `product_types` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_subcategory_id` FOREIGN KEY (`subcategory_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_tax_class_id` FOREIGN KEY (`tax_class_id`) REFERENCES `tax_classes` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `products` ADD CONSTRAINT `fk_products_unit_of_measure_id` FOREIGN KEY (`unit_of_measure_id`) REFERENCES `units_of_measure` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `promotional_expenses` ADD CONSTRAINT `fk_promotional_expenses_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `promotional_expenses` ADD CONSTRAINT `fk_promotional_expenses_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `promotional_expenses` ADD CONSTRAINT `fk_promotional_expenses_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_acquisition_costs` ADD CONSTRAINT `fk_purchase_acquisition_costs_goods_receipt_id` FOREIGN KEY (`goods_receipt_id`) REFERENCES `goods_receipts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_acquisition_costs` ADD CONSTRAINT `fk_purchase_acquisition_costs_purchase_bill_id` FOREIGN KEY (`purchase_bill_id`) REFERENCES `purchase_bills` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bill_items` ADD CONSTRAINT `fk_purchase_bill_items_purchase_bill_id` FOREIGN KEY (`purchase_bill_id`) REFERENCES `purchase_bills` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bill_items` ADD CONSTRAINT `fk_purchase_bill_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_goods_receipt_id` FOREIGN KEY (`goods_receipt_id`) REFERENCES `goods_receipts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_order_items` ADD CONSTRAINT `fk_purchase_order_items_purchase_order_id` FOREIGN KEY (`purchase_order_id`) REFERENCES `purchase_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_order_items` ADD CONSTRAINT `fk_purchase_order_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refund_items` ADD CONSTRAINT `fk_refund_items_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refund_items` ADD CONSTRAINT `fk_refund_items_refund_id` FOREIGN KEY (`refund_id`) REFERENCES `refunds` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refund_reversals` ADD CONSTRAINT `fk_refund_reversals_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refund_reversals` ADD CONSTRAINT `fk_refund_reversals_refund_id` FOREIGN KEY (`refund_id`) REFERENCES `refunds` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refund_transactions` ADD CONSTRAINT `fk_refund_transactions_refund_id` FOREIGN KEY (`refund_id`) REFERENCES `refunds` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refunds` ADD CONSTRAINT `fk_refunds_admin_decided_by_user_id` FOREIGN KEY (`admin_decided_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refunds` ADD CONSTRAINT `fk_refunds_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refunds` ADD CONSTRAINT `fk_refunds_requested_by_user_id` FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refunds` ADD CONSTRAINT `fk_refunds_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `refunds` ADD CONSTRAINT `fk_refunds_sale_payment_id` FOREIGN KEY (`sale_payment_id`) REFERENCES `sale_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `replacement_orders` ADD CONSTRAINT `fk_replacement_orders_original_business_order_id` FOREIGN KEY (`original_business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `replacement_orders` ADD CONSTRAINT `fk_replacement_orders_replacement_business_order_id` FOREIGN KEY (`replacement_business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `replacement_orders` ADD CONSTRAINT `fk_replacement_orders_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `report_generation_logs` ADD CONSTRAINT `fk_report_generation_logs_generated_by_user_id` FOREIGN KEY (`generated_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_inspections` ADD CONSTRAINT `fk_return_inspections_inspected_by_user_id` FOREIGN KEY (`inspected_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_inspections` ADD CONSTRAINT `fk_return_inspections_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_pickups` ADD CONSTRAINT `fk_return_pickups_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_pickups` ADD CONSTRAINT `fk_return_pickups_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_request_items` ADD CONSTRAINT `fk_return_request_items_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_request_items` ADD CONSTRAINT `fk_return_request_items_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_requests` ADD CONSTRAINT `fk_return_requests_admin_decided_by_user_id` FOREIGN KEY (`admin_decided_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_requests` ADD CONSTRAINT `fk_return_requests_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_requests` ADD CONSTRAINT `fk_return_requests_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_batch_id` FOREIGN KEY (`batch_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_inventory_movement_id` FOREIGN KEY (`inventory_movement_id`) REFERENCES `inventory_movements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_return_inspection_id` FOREIGN KEY (`return_inspection_id`) REFERENCES `return_inspections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_return_request_id` FOREIGN KEY (`return_request_id`) REFERENCES `return_requests` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_stock_adjustments` ADD CONSTRAINT `fk_return_stock_adjustments_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `review_edit_history` ADD CONSTRAINT `fk_review_edit_history_edited_by_user_id` FOREIGN KEY (`edited_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `review_edit_history` ADD CONSTRAINT `fk_review_edit_history_review_id` FOREIGN KEY (`review_id`) REFERENCES `reviews` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_delivery_personnel_user_id` FOREIGN KEY (`delivery_personnel_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `role_permissions` ADD CONSTRAINT `fk_role_permissions_granted_by_user_id` FOREIGN KEY (`granted_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `role_permissions` ADD CONSTRAINT `fk_role_permissions_permission_action_id` FOREIGN KEY (`permission_action_id`) REFERENCES `permission_actions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `role_permissions` ADD CONSTRAINT `fk_role_permissions_permission_category_id` FOREIGN KEY (`permission_category_id`) REFERENCES `permission_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `role_permissions` ADD CONSTRAINT `fk_role_permissions_revoked_by_user_id` FOREIGN KEY (`revoked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `role_permissions` ADD CONSTRAINT `fk_role_permissions_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_cash_drawer_id` FOREIGN KEY (`cash_drawer_id`) REFERENCES `cash_drawers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_payment_attempt_id` FOREIGN KEY (`payment_attempt_id`) REFERENCES `payment_attempts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_payment_method_id` FOREIGN KEY (`payment_method_id`) REFERENCES `payment_methods` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sale_payments` ADD CONSTRAINT `fk_sale_payments_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_order_status_history` ADD CONSTRAINT `fk_sales_order_status_history_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_order_status_history` ADD CONSTRAINT `fk_sales_order_status_history_sales_order_id` FOREIGN KEY (`sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_currency_code` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_customer_address_id` FOREIGN KEY (`customer_address_id`) REFERENCES `customer_addresses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_pos_session_id` FOREIGN KEY (`pos_session_id`) REFERENCES `pos_sessions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_pos_terminal_id` FOREIGN KEY (`pos_terminal_id`) REFERENCES `pos_terminals` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sales_orders` ADD CONSTRAINT `fk_sales_orders_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configuration_history` ADD CONSTRAINT `fk_scoped_configuration_history_changed_by_user_id` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configuration_history` ADD CONSTRAINT `fk_scoped_configuration_history_system_configuration_id` FOREIGN KEY (`system_configuration_id`) REFERENCES `scoped_configurations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configurations` ADD CONSTRAINT `fk_scoped_configurations_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configurations` ADD CONSTRAINT `fk_scoped_configurations_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configurations` ADD CONSTRAINT `fk_scoped_configurations_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_configurations` ADD CONSTRAINT `fk_scoped_configurations_updated_by_user_id` FOREIGN KEY (`updated_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_granted_by_user_id` FOREIGN KEY (`granted_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_location_id` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_revoked_by_user_id` FOREIGN KEY (`revoked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `scoped_role_assignments` ADD CONSTRAINT `fk_scoped_role_assignments_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `security_event_logs` ADD CONSTRAINT `fk_security_event_logs_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sensitive_action_approvals` ADD CONSTRAINT `fk_sensitive_action_approvals_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sensitive_action_approvals` ADD CONSTRAINT `fk_sensitive_action_approvals_requested_by_user_id` FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sensitive_action_approvals` ADD CONSTRAINT `fk_sensitive_action_approvals_sensitive_action_config_id` FOREIGN KEY (`sensitive_action_config_id`) REFERENCES `sensitive_action_configs` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `serialised_units` ADD CONSTRAINT `fk_serialised_units_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `serialised_units` ADD CONSTRAINT `fk_serialised_units_lot_id` FOREIGN KEY (`lot_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `serialised_units` ADD CONSTRAINT `fk_serialised_units_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `serialised_units` ADD CONSTRAINT `fk_serialised_units_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_bookings` ADD CONSTRAINT `fk_service_bookings_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_bookings` ADD CONSTRAINT `fk_service_bookings_service_definition_id` FOREIGN KEY (`service_definition_id`) REFERENCES `service_definitions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_definitions` ADD CONSTRAINT `fk_service_definitions_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_resources` ADD CONSTRAINT `fk_service_resources_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_resources` ADD CONSTRAINT `fk_service_resources_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_zones` ADD CONSTRAINT `fk_service_zones_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_accounts` ADD CONSTRAINT `fk_settlement_accounts_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_accounts` ADD CONSTRAINT `fk_settlement_accounts_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_accounts` ADD CONSTRAINT `fk_settlement_accounts_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_business_settlement_id` FOREIGN KEY (`business_settlement_id`) REFERENCES `business_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_channel_id` FOREIGN KEY (`channel_id`) REFERENCES `sales_channels` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_cod_cash_collection_id` FOREIGN KEY (`cod_cash_collection_id`) REFERENCES `cod_cash_collections` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_delivery_personnel_settlement_id` FOREIGN KEY (`delivery_personnel_settlement_id`) REFERENCES `delivery_personnel_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_sale_payment_id` FOREIGN KEY (`sale_payment_id`) REFERENCES `sale_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_payouts` ADD CONSTRAINT `fk_settlement_payouts_business_settlement_id` FOREIGN KEY (`business_settlement_id`) REFERENCES `business_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_payouts` ADD CONSTRAINT `fk_settlement_payouts_delivery_personnel_settlement_id` FOREIGN KEY (`delivery_personnel_settlement_id`) REFERENCES `delivery_personnel_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_reversals` ADD CONSTRAINT `fk_settlement_reversals_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_reversals` ADD CONSTRAINT `fk_settlement_reversals_business_settlement_id` FOREIGN KEY (`business_settlement_id`) REFERENCES `business_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_reversals` ADD CONSTRAINT `fk_settlement_reversals_delivery_personnel_settlement_id` FOREIGN KEY (`delivery_personnel_settlement_id`) REFERENCES `delivery_personnel_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipment_items` ADD CONSTRAINT `fk_shipment_items_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipment_items` ADD CONSTRAINT `fk_shipment_items_shipment_id` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipment_tracking_events` ADD CONSTRAINT `fk_shipment_tracking_events_shipment_id` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipments` ADD CONSTRAINT `fk_shipments_carrier_id` FOREIGN KEY (`carrier_id`) REFERENCES `carriers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipments` ADD CONSTRAINT `fk_shipments_carrier_service_id` FOREIGN KEY (`carrier_service_id`) REFERENCES `carrier_services` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `shipments` ADD CONSTRAINT `fk_shipments_fulfilment_id` FOREIGN KEY (`fulfilment_id`) REFERENCES `fulfilments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_advance_repayments` ADD CONSTRAINT `fk_staff_advance_repayments_advance_id` FOREIGN KEY (`advance_id`) REFERENCES `staff_advances` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_advance_repayments` ADD CONSTRAINT `fk_staff_advance_repayments_salary_payment_id` FOREIGN KEY (`salary_payment_id`) REFERENCES `staff_salary_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_advances` ADD CONSTRAINT `fk_staff_advances_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_advances` ADD CONSTRAINT `fk_staff_advances_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_advances` ADD CONSTRAINT `fk_staff_advances_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_incentives` ADD CONSTRAINT `fk_staff_incentives_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_incentives` ADD CONSTRAINT `fk_staff_incentives_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_incentives` ADD CONSTRAINT `fk_staff_incentives_salary_payment_id` FOREIGN KEY (`salary_payment_id`) REFERENCES `staff_salary_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_incentives` ADD CONSTRAINT `fk_staff_incentives_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_salary_payments` ADD CONSTRAINT `fk_staff_salary_payments_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_salary_payments` ADD CONSTRAINT `fk_staff_salary_payments_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_salary_structures` ADD CONSTRAINT `fk_staff_salary_structures_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_salary_structures` ADD CONSTRAINT `fk_staff_salary_structures_employee_id` FOREIGN KEY (`employee_id`, `business_id`, `user_id`) REFERENCES `employees` (`id`, `business_id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_salary_structures` ADD CONSTRAINT `fk_staff_salary_structures_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustment_items` ADD CONSTRAINT `fk_stock_adjustment_items_batch_id` FOREIGN KEY (`batch_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustment_items` ADD CONSTRAINT `fk_stock_adjustment_items_stock_adjustment_id` FOREIGN KEY (`stock_adjustment_id`) REFERENCES `stock_adjustments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustment_items` ADD CONSTRAINT `fk_stock_adjustment_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `fk_stock_adjustments_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `fk_stock_adjustments_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_adjustments` ADD CONSTRAINT `fk_stock_adjustments_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_balances` ADD CONSTRAINT `fk_stock_balances_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_balances` ADD CONSTRAINT `fk_stock_balances_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_count_items` ADD CONSTRAINT `fk_stock_count_items_lot_id` FOREIGN KEY (`lot_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_count_items` ADD CONSTRAINT `fk_stock_count_items_serialised_unit_id` FOREIGN KEY (`serialised_unit_id`) REFERENCES `serialised_units` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_count_items` ADD CONSTRAINT `fk_stock_count_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_counts` ADD CONSTRAINT `fk_stock_counts_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_lots` ADD CONSTRAINT `fk_stock_lots_goods_receipt_item_id` FOREIGN KEY (`goods_receipt_item_id`) REFERENCES `goods_receipt_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_lots` ADD CONSTRAINT `fk_stock_lots_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_lots` ADD CONSTRAINT `fk_stock_lots_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_reservations` ADD CONSTRAINT `fk_stock_reservations_batch_id` FOREIGN KEY (`batch_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_reservations` ADD CONSTRAINT `fk_stock_reservations_business_order_id` FOREIGN KEY (`business_order_id`) REFERENCES `business_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_reservations` ADD CONSTRAINT `fk_stock_reservations_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_reservations` ADD CONSTRAINT `fk_stock_reservations_order_item_id` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_reservations` ADD CONSTRAINT `fk_stock_reservations_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfer_items` ADD CONSTRAINT `fk_stock_transfer_items_lot_id` FOREIGN KEY (`lot_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfer_items` ADD CONSTRAINT `fk_stock_transfer_items_serialised_unit_id` FOREIGN KEY (`serialised_unit_id`) REFERENCES `serialised_units` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfer_items` ADD CONSTRAINT `fk_stock_transfer_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfers` ADD CONSTRAINT `fk_stock_transfers_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfers` ADD CONSTRAINT `fk_stock_transfers_from_location_id` FOREIGN KEY (`from_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_transfers` ADD CONSTRAINT `fk_stock_transfers_to_location_id` FOREIGN KEY (`to_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_valuation_balances` ADD CONSTRAINT `fk_stock_valuation_balances_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `stock_valuation_balances` ADD CONSTRAINT `fk_stock_valuation_balances_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `storefront_fulfilment_locations` ADD CONSTRAINT `fk_storefront_fulfilment_locations_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `storefront_fulfilment_locations` ADD CONSTRAINT `fk_storefront_fulfilment_locations_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `storefront_status_history` ADD CONSTRAINT `fk_storefront_status_history_storefront_id` FOREIGN KEY (`storefront_id`) REFERENCES `storefronts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `storefronts` ADD CONSTRAINT `fk_storefronts_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_ledger_entries` ADD CONSTRAINT `fk_supplier_ledger_entries_reversal_of_entry_id` FOREIGN KEY (`reversal_of_entry_id`) REFERENCES `supplier_ledger_entries` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_ledger_entries` ADD CONSTRAINT `fk_supplier_ledger_entries_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payment_allocations` ADD CONSTRAINT `fk_supplier_payment_allocations_purchase_bill_id` FOREIGN KEY (`purchase_bill_id`) REFERENCES `purchase_bills` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payment_allocations` ADD CONSTRAINT `fk_supplier_payment_allocations_supplier_payment_id` FOREIGN KEY (`supplier_payment_id`) REFERENCES `supplier_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payments` ADD CONSTRAINT `fk_supplier_payments_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payments` ADD CONSTRAINT `fk_supplier_payments_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payments` ADD CONSTRAINT `fk_supplier_payments_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_products` ADD CONSTRAINT `fk_supplier_products_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_products` ADD CONSTRAINT `fk_supplier_products_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_return_items` ADD CONSTRAINT `fk_supplier_return_items_batch_id` FOREIGN KEY (`batch_id`) REFERENCES `stock_lots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_return_items` ADD CONSTRAINT `fk_supplier_return_items_supplier_return_id` FOREIGN KEY (`supplier_return_id`) REFERENCES `supplier_returns` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_return_items` ADD CONSTRAINT `fk_supplier_return_items_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_returns` ADD CONSTRAINT `fk_supplier_returns_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_returns` ADD CONSTRAINT `fk_supplier_returns_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_returns` ADD CONSTRAINT `fk_supplier_returns_supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `suppliers` ADD CONSTRAINT `fk_suppliers_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_ticket_messages` ADD CONSTRAINT `fk_support_ticket_messages_sender_user_id` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_ticket_messages` ADD CONSTRAINT `fk_support_ticket_messages_support_ticket_id` FOREIGN KEY (`support_ticket_id`) REFERENCES `support_tickets` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_tickets` ADD CONSTRAINT `fk_support_tickets_assigned_to_user_id` FOREIGN KEY (`assigned_to_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_tickets` ADD CONSTRAINT `fk_support_tickets_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_tickets` ADD CONSTRAINT `fk_support_tickets_related_sales_order_id` FOREIGN KEY (`related_sales_order_id`) REFERENCES `sales_orders` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `tax_rates` ADD CONSTRAINT `fk_tax_rates_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `tax_rates` ADD CONSTRAINT `fk_tax_rates_tax_class_id` FOREIGN KEY (`tax_class_id`) REFERENCES `tax_classes` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `two_factor_settings` ADD CONSTRAINT `fk_two_factor_settings_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_granted_by_user_id` FOREIGN KEY (`granted_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_location_id` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_permission_action_id` FOREIGN KEY (`permission_action_id`) REFERENCES `permission_actions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_permission_category_id` FOREIGN KEY (`permission_category_id`) REFERENCES `permission_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_revoked_by_user_id` FOREIGN KEY (`revoked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_permission_overrides` ADD CONSTRAINT `fk_user_permission_overrides_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_sessions` ADD CONSTRAINT `fk_user_sessions_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `variant_attribute_values` ADD CONSTRAINT `fk_variant_attribute_values_attribute_definition_id` FOREIGN KEY (`attribute_definition_id`) REFERENCES `attribute_definitions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `variant_attribute_values` ADD CONSTRAINT `fk_variant_attribute_values_variant_id` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- ===== Proposed ERD v15 additions (14 tables, NOT APPROVED) =====
-- NOT APPROVED / DESIGN ONLY — Unified ERD v15 DDL draft (reconciled)
-- Source: Proposal1 detailed design + Proposal2 idempotency/payload/manual-BIGINT
CREATE TABLE `chart_of_accounts` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NOT NULL,
  `parent_account_id` BIGINT NULL,
  `account_code` VARCHAR(32) NOT NULL,
  `account_name` VARCHAR(255) NOT NULL,
  `account_type` VARCHAR(32) NOT NULL,
  `normal_balance` VARCHAR(8) NOT NULL,
  `statement_section` VARCHAR(64) NULL,
  `cash_flow_category` VARCHAR(32) NULL,
  `is_cash_bank` TINYINT(1) NOT NULL,
  `is_control_account` TINYINT(1) NOT NULL,
  `is_postable` TINYINT(1) NOT NULL,
  `currency_code` CHAR(3) NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `effective_from` DATE NULL,
  `effective_to` DATE NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `chart_of_accounts` ADD CONSTRAINT `fk_chart_of_accounts_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `chart_of_accounts` ADD CONSTRAINT `fk_chart_of_accounts_parent_account_id` FOREIGN KEY (`parent_account_id`) REFERENCES `chart_of_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `posting_rules` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NULL,
  `source_event_type` VARCHAR(64) NOT NULL,
  `rule_version` INT NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `effective_from` DATETIME(6) NOT NULL,
  `effective_to` DATETIME(6) NULL,
  `created_by_user_id` BIGINT NULL,
  `approved_by_user_id` BIGINT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `posting_rules` ADD CONSTRAINT `fk_posting_rules_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rules` ADD CONSTRAINT `fk_posting_rules_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rules` ADD CONSTRAINT `fk_posting_rules_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `posting_rule_lines` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `posting_rule_id` BIGINT NOT NULL,
  `line_no` INT NOT NULL,
  `account_id` BIGINT NULL,
  `account_role` VARCHAR(64) NULL,
  `direction` VARCHAR(8) NOT NULL,
  `amount_source` VARCHAR(64) NOT NULL,
  `location_dimension` VARCHAR(32) NOT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `posting_rule_lines` ADD CONSTRAINT `fk_posting_rule_lines_posting_rule_id` FOREIGN KEY (`posting_rule_id`) REFERENCES `posting_rules` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rule_lines` ADD CONSTRAINT `fk_posting_rule_lines_account_id` FOREIGN KEY (`account_id`) REFERENCES `chart_of_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `accounting_periods` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NOT NULL,
  `period_start` DATE NOT NULL,
  `period_end` DATE NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `closed_by_user_id` BIGINT NULL,
  `closed_at` DATETIME(6) NULL,
  `close_approved_by_user_id` BIGINT NULL,
  `reopened_by_user_id` BIGINT NULL,
  `reopened_at` DATETIME(6) NULL,
  `reopen_reason` TEXT NULL,
  `reopen_count` INT NOT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `accounting_periods` ADD CONSTRAINT `fk_accounting_periods_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `accounting_periods` ADD CONSTRAINT `fk_accounting_periods_closed_by_user_id` FOREIGN KEY (`closed_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `accounting_periods` ADD CONSTRAINT `fk_accounting_periods_close_approved_by_user_id` FOREIGN KEY (`close_approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `accounting_periods` ADD CONSTRAINT `fk_accounting_periods_reopened_by_user_id` FOREIGN KEY (`reopened_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `journal_entries` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NOT NULL,
  `location_id` BIGINT NULL,
  `accounting_period_id` BIGINT NOT NULL,
  `entry_number` VARCHAR(64) NOT NULL,
  `entry_type` VARCHAR(32) NOT NULL,
  `source_document_type` VARCHAR(64) NULL,
  `source_document_id` BIGINT NULL,
  `source_event_type` VARCHAR(64) NULL,
  `idempotency_key` VARCHAR(128) NOT NULL,
  `posting_date` DATE NOT NULL,
  `posted_at` DATETIME(6) NOT NULL,
  `currency_code` CHAR(3) NOT NULL,
  `total_debit` DECIMAL(14,2) NOT NULL,
  `total_credit` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `reversal_of_entry_id` BIGINT NULL,
  `reason` TEXT NULL,
  `created_by_user_id` BIGINT NULL,
  `approved_by_user_id` BIGINT NULL,
  `posting_rule_id` BIGINT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  `payload_hash` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_accounting_period_id` FOREIGN KEY (`accounting_period_id`) REFERENCES `accounting_periods` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_reversal_of_entry_id` FOREIGN KEY (`reversal_of_entry_id`) REFERENCES `journal_entries` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_posting_rule_id` FOREIGN KEY (`posting_rule_id`) REFERENCES `posting_rules` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `journal_lines` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `journal_entry_id` BIGINT NOT NULL,
  `business_id` BIGINT NOT NULL,
  `location_id` BIGINT NULL,
  `account_id` BIGINT NOT NULL,
  `line_no` INT NOT NULL,
  `debit_amount` DECIMAL(14,2) NOT NULL,
  `credit_amount` DECIMAL(14,2) NOT NULL,
  `currency_code` CHAR(3) NOT NULL,
  `memo` VARCHAR(255) NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_journal_entry_id` FOREIGN KEY (`journal_entry_id`) REFERENCES `journal_entries` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_account_id` FOREIGN KEY (`account_id`) REFERENCES `chart_of_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `financial_statement_snapshots` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NOT NULL,
  `accounting_period_id` BIGINT NOT NULL,
  `statement_type` VARCHAR(32) NOT NULL,
  `currency_code` CHAR(3) NOT NULL,
  `generated_by_user_id` BIGINT NULL,
  `generated_at` DATETIME(6) NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `total_debit` DECIMAL(14,2) NULL,
  `total_credit` DECIMAL(14,2) NULL,
  `net_result` DECIMAL(14,2) NULL,
  `opening_cash` DECIMAL(14,2) NULL,
  `closing_cash` DECIMAL(14,2) NULL,
  `supersedes_snapshot_id` BIGINT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_statement_snapshots_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_statement_snapshots_accounting_period_id` FOREIGN KEY (`accounting_period_id`) REFERENCES `accounting_periods` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_statement_snapshots_generated_by_user_id` FOREIGN KEY (`generated_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_statement_snapshots_supersedes_snapshot_id` FOREIGN KEY (`supersedes_snapshot_id`) REFERENCES `financial_statement_snapshots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `financial_statement_lines` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `snapshot_id` BIGINT NOT NULL,
  `account_id` BIGINT NULL,
  `line_label` VARCHAR(255) NOT NULL,
  `section` VARCHAR(64) NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `sort_order` INT NOT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `financial_statement_lines` ADD CONSTRAINT `fk_financial_statement_lines_snapshot_id` FOREIGN KEY (`snapshot_id`) REFERENCES `financial_statement_snapshots` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_lines` ADD CONSTRAINT `fk_financial_statement_lines_account_id` FOREIGN KEY (`account_id`) REFERENCES `chart_of_accounts` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `two_factor_recovery_codes` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `two_factor_setting_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `code_hash` VARCHAR(255) NOT NULL,
  `issued_at` DATETIME(6) NOT NULL,
  `used_at` DATETIME(6) NULL,
  `expires_at` DATETIME(6) NULL,
  `revoked_at` DATETIME(6) NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `two_factor_recovery_codes` ADD CONSTRAINT `fk_two_factor_recovery_codes_two_factor_setting_id` FOREIGN KEY (`two_factor_setting_id`) REFERENCES `two_factor_settings` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `two_factor_recovery_codes` ADD CONSTRAINT `fk_two_factor_recovery_codes_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `support_access_grants` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `support_user_id` BIGINT NOT NULL,
  `business_id` BIGINT NOT NULL,
  `location_id` BIGINT NULL,
  `support_ticket_id` BIGINT NOT NULL,
  `reason` TEXT NOT NULL,
  `access_scope` VARCHAR(64) NOT NULL,
  `requested_by_user_id` BIGINT NOT NULL,
  `approved_by_user_id` BIGINT NULL,
  `status` VARCHAR(32) NOT NULL,
  `starts_at` DATETIME(6) NULL,
  `expires_at` DATETIME(6) NULL,
  `revoked_by_user_id` BIGINT NULL,
  `revoked_at` DATETIME(6) NULL,
  `two_factor_verified_at` DATETIME(6) NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_support_user_id` FOREIGN KEY (`support_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_support_ticket_id` FOREIGN KEY (`support_ticket_id`) REFERENCES `support_tickets` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_requested_by_user_id` FOREIGN KEY (`requested_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_access_grants_revoked_by_user_id` FOREIGN KEY (`revoked_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `category_return_policies` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `business_id` BIGINT NULL,
  `category_id` BIGINT NOT NULL,
  `return_window_days` INT NOT NULL,
  `effective_from` DATETIME(6) NOT NULL,
  `effective_to` DATETIME(6) NULL,
  `created_by_user_id` BIGINT NULL,
  `status` VARCHAR(32) NOT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `category_return_policies` ADD CONSTRAINT `fk_category_return_policies_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_return_policies` ADD CONSTRAINT `fk_category_return_policies_category_id` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `category_return_policies` ADD CONSTRAINT `fk_category_return_policies_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `audit_signed_exports` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `export_date` DATE NOT NULL,
  `period_start` DATETIME(6) NOT NULL,
  `period_end` DATETIME(6) NOT NULL,
  `record_count` BIGINT NOT NULL,
  `chain_head_hash` VARCHAR(128) NOT NULL,
  `export_signature` TEXT NOT NULL,
  `signing_key_id` VARCHAR(128) NOT NULL,
  `file_location` VARCHAR(512) NULL,
  `verification_status` VARCHAR(32) NOT NULL,
  `verified_by_user_id` BIGINT NULL,
  `verified_at` DATETIME(6) NULL,
  `verification_note` TEXT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `audit_signed_exports` ADD CONSTRAINT `fk_audit_signed_exports_verified_by_user_id` FOREIGN KEY (`verified_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `legal_validation_signoffs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `jurisdiction_id` BIGINT NOT NULL,
  `business_id` BIGINT NULL,
  `advisor_name` VARCHAR(255) NOT NULL,
  `advisor_firm` VARCHAR(255) NULL,
  `validation_scope` JSON NOT NULL,
  `configuration_version` VARCHAR(64) NOT NULL,
  `validated_at` DATETIME(6) NOT NULL,
  `expires_at` DATETIME(6) NULL,
  `status` VARCHAR(32) NOT NULL,
  `findings_reference` VARCHAR(512) NULL,
  `recorded_by_user_id` BIGINT NOT NULL,
  `supersedes_signoff_id` BIGINT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `legal_validation_signoffs` ADD CONSTRAINT `fk_legal_validation_signoffs_jurisdiction_id` FOREIGN KEY (`jurisdiction_id`) REFERENCES `jurisdictions` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `legal_validation_signoffs` ADD CONSTRAINT `fk_legal_validation_signoffs_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `legal_validation_signoffs` ADD CONSTRAINT `fk_legal_validation_signoffs_recorded_by_user_id` FOREIGN KEY (`recorded_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `legal_validation_signoffs` ADD CONSTRAINT `fk_legal_validation_signoffs_supersedes_signoff_id` FOREIGN KEY (`supersedes_signoff_id`) REFERENCES `legal_validation_signoffs` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE `settlement_line_disputes` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `settlement_line_id` BIGINT NOT NULL,
  `business_settlement_id` BIGINT NOT NULL,
  `business_id` BIGINT NOT NULL,
  `raised_by_user_id` BIGINT NOT NULL,
  `reason` TEXT NOT NULL,
  `evidence_reference` VARCHAR(512) NULL,
  `held_amount` DECIMAL(14,2) NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `raised_at` DATETIME(6) NOT NULL,
  `resolution_due_at` DATETIME(6) NOT NULL,
  `resolved_by_user_id` BIGINT NULL,
  `resolved_at` DATETIME(6) NULL,
  `resolution_note` TEXT NULL,
  `compensating_line_id` BIGINT NULL,
  `created_at` DATETIME(6) NOT NULL,
  `updated_at` DATETIME(6) NOT NULL,
  `version` INT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_settlement_line_id` FOREIGN KEY (`settlement_line_id`) REFERENCES `settlement_lines` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_business_settlement_id` FOREIGN KEY (`business_settlement_id`) REFERENCES `business_settlements` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_raised_by_user_id` FOREIGN KEY (`raised_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_resolved_by_user_id` FOREIGN KEY (`resolved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_line_disputes_compensating_line_id` FOREIGN KEY (`compensating_line_id`) REFERENCES `settlement_lines` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD UNIQUE KEY `uk_journal_entries_idempotency` (`business_id`,`idempotency_key`);

-- Existing-table added columns + FKs (19) — DESIGN ONLY
ALTER TABLE `user_sessions` ADD COLUMN `selected_business_id` BIGINT NULL;
ALTER TABLE `user_sessions` ADD COLUMN `selected_location_id` BIGINT NULL;
ALTER TABLE `user_sessions` ADD COLUMN `context_selected_at` DATETIME(6) NULL;
ALTER TABLE `user_sessions` ADD COLUMN `context_source` VARCHAR(32) NULL;
ALTER TABLE `user_sessions` ADD COLUMN `support_access_grant_id` BIGINT NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `totp_secret_ciphertext` VARBINARY(512) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `secret_key_version` INT NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `enrolment_started_at` DATETIME(6) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `grace_deadline_at` DATETIME(6) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `mandatory_source` VARCHAR(32) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `last_verified_at` DATETIME(6) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `last_used_counter` BIGINT NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `failed_attempt_count` INT NOT NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `locked_until` DATETIME(6) NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `reset_by_user_id` BIGINT NULL;
ALTER TABLE `two_factor_settings` ADD COLUMN `reset_at` DATETIME(6) NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `is_high_risk` TINYINT(1) NOT NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `high_risk_categories` JSON NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `high_risk_reason` TEXT NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `countersign_required` TINYINT(1) NOT NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `countersigned_by_user_id` BIGINT NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `countersigned_at` DATETIME(6) NULL;
ALTER TABLE `business_registration_requests` ADD COLUMN `countersign_approval_id` BIGINT NULL;
ALTER TABLE `sensitive_action_approvals` ADD COLUMN `risk_category` VARCHAR(64) NULL;
ALTER TABLE `sensitive_action_approvals` ADD COLUMN `requires_super_admin_countersign` TINYINT(1) NOT NULL;
ALTER TABLE `sensitive_action_approvals` ADD COLUMN `countersigned_by_user_id` BIGINT NULL;
ALTER TABLE `sensitive_action_approvals` ADD COLUMN `countersigned_at` DATETIME(6) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `business_id` BIGINT NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_enabled` TINYINT(1) NOT NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_max_hours` DECIMAL(5,2) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_queued_value_cap` DECIMAL(14,2) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_queued_count_cap` INT NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_per_transaction_cap` DECIMAL(14,2) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `offline_since_at` DATETIME(6) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `last_successful_sync_at` DATETIME(6) NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `queued_transaction_count` INT NOT NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `queued_value_amount` DECIMAL(14,2) NOT NULL;
ALTER TABLE `pos_terminals` ADD COLUMN `cap_state` VARCHAR(32) NOT NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `business_id` BIGINT NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `location_id` BIGINT NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `offline_started_at` DATETIME(6) NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `queued_transaction_count` INT NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `queued_value_amount` DECIMAL(14,2) NULL;
ALTER TABLE `offline_sync_batches` ADD COLUMN `cap_breach_flag` TINYINT(1) NOT NULL;
ALTER TABLE `offline_sync_events` ADD COLUMN `sequence_no` BIGINT NULL;
ALTER TABLE `offline_sync_events` ADD COLUMN `transaction_amount` DECIMAL(14,2) NULL;
ALTER TABLE `offline_sync_events` ADD COLUMN `cap_evaluation` VARCHAR(32) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `business_id` BIGINT NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancelled_at` DATETIME(6) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancelled_by_user_id` BIGINT NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancellation_reason` TEXT NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancellation_fee_amount` DECIMAL(14,2) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancellation_fee_currency` CHAR(3) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `cancellation_fee_status` VARCHAR(32) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `free_cancellation_deadline_at` DATETIME(6) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `no_show_at` DATETIME(6) NULL;
ALTER TABLE `service_bookings` ADD COLUMN `no_show_recorded_by_user_id` BIGINT NULL;
ALTER TABLE `return_requests` ADD COLUMN `applied_return_window_days` INT NULL;
ALTER TABLE `return_requests` ADD COLUMN `return_deadline_at` DATETIME(6) NULL;
ALTER TABLE `return_requests` ADD COLUMN `return_policy_id` BIGINT NULL;
ALTER TABLE `audit_logs` ADD COLUMN `chain_sequence` BIGINT NULL;
ALTER TABLE `audit_logs` ADD COLUMN `previous_hash` VARCHAR(128) NULL;
ALTER TABLE `audit_logs` ADD COLUMN `record_hash` VARCHAR(128) NULL;
ALTER TABLE `audit_logs` ADD COLUMN `hash_algorithm` VARCHAR(32) NULL;
ALTER TABLE `audit_logs` ADD COLUMN `signed_export_id` BIGINT NULL;
ALTER TABLE `backups` ADD COLUMN `backup_kind` VARCHAR(32) NULL;
ALTER TABLE `backups` ADD COLUMN `pitr_from_at` DATETIME(6) NULL;
ALTER TABLE `backups` ADD COLUMN `pitr_to_at` DATETIME(6) NULL;
ALTER TABLE `backups` ADD COLUMN `encryption_status` VARCHAR(32) NULL;
ALTER TABLE `backups` ADD COLUMN `retention_policy_years` INT NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `is_drill` TINYINT(1) NOT NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `drill_scheduled_at` DATETIME(6) NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `target_environment` VARCHAR(64) NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `approved_by_user_id` BIGINT NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `rpo_measured_minutes` DECIMAL(10,2) NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `rto_measured_minutes` DECIMAL(10,2) NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `drill_result` VARCHAR(32) NULL;
ALTER TABLE `backup_restore_logs` ADD COLUMN `corrective_action` TEXT NULL;
ALTER TABLE `report_generation_logs` ADD COLUMN `business_id` BIGINT NULL;
ALTER TABLE `report_generation_logs` ADD COLUMN `location_id` BIGINT NULL;
ALTER TABLE `report_generation_logs` ADD COLUMN `accounting_period_id` BIGINT NULL;
ALTER TABLE `report_generation_logs` ADD COLUMN `scope_snapshot` JSON NULL;
ALTER TABLE `settlement_lines` ADD COLUMN `dispute_status` VARCHAR(32) NOT NULL;
ALTER TABLE `settlement_lines` ADD COLUMN `held_amount` DECIMAL(14,2) NOT NULL;
ALTER TABLE `user_sessions` ADD CONSTRAINT `fk_user_sessions_selected_business_id` FOREIGN KEY (`selected_business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_sessions` ADD CONSTRAINT `fk_user_sessions_selected_location_id` FOREIGN KEY (`selected_location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `user_sessions` ADD CONSTRAINT `fk_user_sessions_support_access_grant_id` FOREIGN KEY (`support_access_grant_id`) REFERENCES `support_access_grants` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `two_factor_settings` ADD CONSTRAINT `fk_two_factor_settings_reset_by_user_id` FOREIGN KEY (`reset_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_countersigned_by_user_id` FOREIGN KEY (`countersigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_registration_requests` ADD CONSTRAINT `fk_business_registration_requests_countersign_approval_id` FOREIGN KEY (`countersign_approval_id`) REFERENCES `sensitive_action_approvals` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `sensitive_action_approvals` ADD CONSTRAINT `fk_sensitive_action_approvals_countersigned_by_user_id` FOREIGN KEY (`countersigned_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `pos_terminals` ADD CONSTRAINT `fk_pos_terminals_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `offline_sync_batches` ADD CONSTRAINT `fk_offline_sync_batches_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `offline_sync_batches` ADD CONSTRAINT `fk_offline_sync_batches_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_bookings` ADD CONSTRAINT `fk_service_bookings_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_bookings` ADD CONSTRAINT `fk_service_bookings_cancelled_by_user_id` FOREIGN KEY (`cancelled_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `service_bookings` ADD CONSTRAINT `fk_service_bookings_no_show_recorded_by_user_id` FOREIGN KEY (`no_show_recorded_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `return_requests` ADD CONSTRAINT `fk_return_requests_return_policy_id` FOREIGN KEY (`return_policy_id`) REFERENCES `category_return_policies` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_signed_export_id` FOREIGN KEY (`signed_export_id`) REFERENCES `audit_signed_exports` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `backup_restore_logs` ADD CONSTRAINT `fk_backup_restore_logs_approved_by_user_id` FOREIGN KEY (`approved_by_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `report_generation_logs` ADD CONSTRAINT `fk_report_generation_logs_business_id` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `report_generation_logs` ADD CONSTRAINT `fk_report_generation_logs_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `report_generation_logs` ADD CONSTRAINT `fk_report_generation_logs_accounting_period_id` FOREIGN KEY (`accounting_period_id`) REFERENCES `accounting_periods` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Revision3 constraint declarations (DESIGN ONLY)
ALTER TABLE `chart_of_accounts` ADD UNIQUE KEY `uk_chart_of_accounts_1` (`business_id`, `account_code`);
-- CHECK chart_of_accounts: account_type in (ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE); normal_balance in (DEBIT, CREDIT); effective_to >= effective_from when both set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `chart_of_accounts` ADD INDEX `idx_chart_of_accounts_3_0` (`business_id`, `account_type`, `status`);
ALTER TABLE `chart_of_accounts` ADD INDEX `idx_chart_of_accounts_3_1` (`business_id`, `is_cash_bank`);
ALTER TABLE `chart_of_accounts` ADD INDEX `idx_chart_of_accounts_3_2` (`parent_account_id`);
ALTER TABLE `posting_rules` ADD UNIQUE KEY `uk_posting_rules_4` (`business_id`, `source_event_type`, `rule_version`);
-- CHECK posting_rules: approved_by_user_id <> created_by_user_id when both set; effective_to > effective_from when set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `posting_rules` ADD INDEX `idx_posting_rules_6_0` (`source_event_type`, `status`, `effective_from`);
ALTER TABLE `posting_rule_lines` ADD UNIQUE KEY `uk_posting_rule_lines_7` (`posting_rule_id`, `line_no`);
-- CHECK posting_rule_lines: direction in (DEBIT, CREDIT); exactly one of account_id / account_role set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `accounting_periods` ADD UNIQUE KEY `uk_accounting_periods_9` (`business_id`, `period_start`, `period_end`);
-- CHECK accounting_periods: period_end >= period_start; status in (OPEN, CLOSING, CLOSED, REOPENED); reopen_reason required when status = REOPENED [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `accounting_periods` ADD INDEX `idx_accounting_periods_11_0` (`business_id`, `status`, `period_start`);
ALTER TABLE `journal_entries` ADD UNIQUE KEY `uk_journal_entries_12` (`business_id`, `entry_number`);
-- CHECK journal_entries: total_debit = total_credit; total_debit >= 0; reason required for MANUAL/REVERSAL; approved_by_user_id <> created_by_user_id when both set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `journal_entries` ADD INDEX `idx_journal_entries_14_0` (`business_id`, `posting_date`);
ALTER TABLE `journal_entries` ADD INDEX `idx_journal_entries_14_1` (`accounting_period_id`, `status`);
ALTER TABLE `journal_entries` ADD INDEX `idx_journal_entries_14_2` (`source_document_type`, `source_document_id`);
ALTER TABLE `journal_entries` ADD INDEX `idx_journal_entries_14_3` (`reversal_of_entry_id`);
ALTER TABLE `journal_lines` ADD UNIQUE KEY `uk_journal_lines_15` (`journal_entry_id`, `line_no`);
-- CHECK journal_lines: debit_amount >= 0 and credit_amount >= 0; exactly one of debit_amount / credit_amount > 0 [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `journal_lines` ADD INDEX `idx_journal_lines_17_0` (`business_id`, `account_id`);
ALTER TABLE `journal_lines` ADD INDEX `idx_journal_lines_17_1` (`account_id`);
ALTER TABLE `journal_lines` ADD INDEX `idx_journal_lines_17_2` (`location_id`);
-- CHECK financial_statement_snapshots: statement_type in (TRIAL_BALANCE, PROFIT_LOSS, BALANCE_SHEET, CASH_FLOW); total_debit = total_credit when both set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `financial_statement_snapshots` ADD INDEX `idx_financial_statement_snapshots_19_0` (`business_id`, `accounting_period_id`, `statement_type`, `status`);
ALTER TABLE `financial_statement_lines` ADD UNIQUE KEY `uk_financial_statement_lines_20` (`snapshot_id`, `sort_order`);
ALTER TABLE `financial_statement_lines` ADD INDEX `idx_financial_statement_lines_21_0` (`snapshot_id`);
ALTER TABLE `financial_statement_lines` ADD INDEX `idx_financial_statement_lines_21_1` (`account_id`);
ALTER TABLE `two_factor_recovery_codes` ADD UNIQUE KEY `uk_two_factor_recovery_codes_22` (`two_factor_setting_id`, `code_hash`);
ALTER TABLE `two_factor_recovery_codes` ADD INDEX `idx_two_factor_recovery_codes_23_0` (`user_id`, `used_at`);
ALTER TABLE `two_factor_recovery_codes` ADD INDEX `idx_two_factor_recovery_codes_23_1` (`two_factor_setting_id`, `revoked_at`);
-- CHECK support_access_grants: access_scope = READ_ONLY; expires_at <= starts_at + 4 hours (PERM-2B ceiling); approved_by_user_id <> requested_by_user_id when set; revoked fields set together [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `support_access_grants` ADD INDEX `idx_support_access_grants_25_0` (`support_user_id`, `status`, `expires_at`);
ALTER TABLE `support_access_grants` ADD INDEX `idx_support_access_grants_25_1` (`business_id`, `status`);
ALTER TABLE `support_access_grants` ADD INDEX `idx_support_access_grants_25_2` (`support_ticket_id`);
-- CHECK category_return_policies: return_window_days > 0; effective_to > effective_from when set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `category_return_policies` ADD INDEX `idx_category_return_policies_27_0` (`category_id`, `business_id`, `effective_from`);
ALTER TABLE `audit_signed_exports` ADD UNIQUE KEY `uk_audit_signed_exports_28` (`export_date`);
-- CHECK audit_signed_exports: period_end > period_start; record_count >= 0; verification_status in (PENDING, VERIFIED, FAILED) [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `audit_signed_exports` ADD INDEX `idx_audit_signed_exports_30_0` (`verification_status`, `export_date`);
-- CHECK legal_validation_signoffs: expires_at > validated_at when set; status in (ACTIVE, EXPIRED, SUPERSEDED, REVOKED) [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `legal_validation_signoffs` ADD INDEX `idx_legal_validation_signoffs_32_0` (`jurisdiction_id`, `business_id`, `status`);
ALTER TABLE `legal_validation_signoffs` ADD INDEX `idx_legal_validation_signoffs_32_1` (`configuration_version`);
-- CHECK settlement_line_disputes: held_amount > 0; resolution_due_at = raised_at + 7 days (target stored, ageing computed); resolved_by_user_id <> raised_by_user_id when set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `settlement_line_disputes` ADD INDEX `idx_settlement_line_disputes_34_0` (`business_id`, `status`, `resolution_due_at`);
ALTER TABLE `settlement_line_disputes` ADD INDEX `idx_settlement_line_disputes_34_1` (`settlement_line_id`, `status`);
ALTER TABLE `settlement_line_disputes` ADD INDEX `idx_settlement_line_disputes_34_2` (`business_settlement_id`, `status`);
-- CHECK user_sessions (added): selected_location_id requires selected_business_id; context_source enumeration excludes any highest-role value [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `user_sessions` ADD INDEX `idx_user_sessions__added__36_0` (`selected_business_id`, `user_id`);
ALTER TABLE `user_sessions` ADD INDEX `idx_user_sessions__added__36_1` (`support_access_grant_id`);
-- CHECK two_factor_settings (added): failed_attempt_count >= 0; grace_deadline_at set only while enrolment incomplete for a mandatory user [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
-- CHECK business_registration_requests (added): countersign_required = 1 when is_high_risk = 1; countersigned_by_user_id <> reviewed_by_user_id and <> owner_user_id when set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
-- CHECK pos_terminals (added): offline_max_hours <= 12; offline_queued_value_cap <= 200000; offline_queued_count_cap <= 500; offline_per_transaction_cap <= 50000; all caps > 0 when set (downward-only, GAP-3A) [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
-- CHECK offline_sync_batches/events (added): queued values >= 0; transaction_amount >= 0 [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `pos_terminals` ADD INDEX `idx_pos_terminals_offline_batches__added__41_0` (`business_id`, `cap_state`);
ALTER TABLE `pos_terminals` ADD INDEX `idx_pos_terminals_offline_batches__added__41_1` (`business_id`, `location_id`, `status`);
-- CHECK service_bookings (added): cancellation_fee_amount >= 0 when set; cancelled_at and cancellation status move together (application state machine + check where expressible) [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `service_bookings` ADD INDEX `idx_service_bookings__added__43_0` (`business_id`, `status`, `starts_at`);
ALTER TABLE `service_bookings` ADD INDEX `idx_service_bookings__added__43_1` (`cancelled_at`);
-- CHECK return_requests (added): applied_return_window_days > 0 when set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `audit_logs` ADD UNIQUE KEY `uk_audit_logs__added__45` (`chain_sequence`);
ALTER TABLE `audit_logs` ADD INDEX `idx_audit_logs__added__46_0` (`record_hash`);
ALTER TABLE `audit_logs` ADD INDEX `idx_audit_logs__added__46_1` (`signed_export_id`);
ALTER TABLE `audit_logs` ADD INDEX `idx_audit_logs__added__46_2` (`business_id`, `occurred_at`);
-- CHECK backups (added): retention_policy_years >= 5 when set for finance/audit backup kinds; pitr_to_at >= pitr_from_at when both set [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
-- CHECK backup_restore_logs (added): rpo/rto measured >= 0; corrective_action required when drill_result = FAILED [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `backups` ADD INDEX `idx_backups_restore_logs__added__49_0` (`backup_kind`, `status`, `completed_at`);
ALTER TABLE `backup_restore_logs` ADD INDEX `idx_backup_restore_logs_is_drill` (`is_drill`, `drill_scheduled_at`);
ALTER TABLE `report_generation_logs` ADD INDEX `idx_report_generation_logs__added__50_0` (`business_id`, `location_id`, `generated_at`);
ALTER TABLE `report_generation_logs` ADD INDEX `idx_report_generation_logs__added__50_1` (`accounting_period_id`);
-- CHECK settlement_lines (added): held_amount >= 0 and held_amount <= amount; dispute_status in (NONE, HELD, RELEASED) [MySQL 8.4 CHECK where row-local; app enforcement + verification test documented]
ALTER TABLE `settlement_lines` ADD INDEX `idx_settlement_lines__added__52_0` (`dispute_status`);
ALTER TABLE `settlement_lines` ADD INDEX `idx_settlement_lines__added__52_1` (`business_settlement_id`, `dispute_status`);

-- Revision4 defect remediation (DESIGN ONLY)
ALTER TABLE `journal_lines` ADD CONSTRAINT `chk_journal_lines_one_sided` CHECK (debit_amount >= 0 AND credit_amount >= 0 AND (debit_amount = 0) <> (credit_amount = 0));
ALTER TABLE `support_access_grants` ADD CONSTRAINT `chk_support_grants_4h` CHECK (expires_at > starts_at AND expires_at <= starts_at + INTERVAL 4 HOUR);
ALTER TABLE `accounting_periods` ADD CONSTRAINT `chk_accounting_periods_dates` CHECK (period_end >= period_start);
ALTER TABLE `chart_of_accounts` ADD UNIQUE KEY `uk_chart_of_accounts_id_business` (`id`,`business_id`);
ALTER TABLE `accounting_periods` ADD UNIQUE KEY `uk_accounting_periods_id_business` (`id`,`business_id`);
ALTER TABLE `journal_entries` ADD UNIQUE KEY `uk_journal_entries_id_business` (`id`,`business_id`);
ALTER TABLE `business_settlements` ADD UNIQUE KEY `uk_business_settlements_id_business` (`id`,`business_id`);
-- Remaining CHECK rules requiring app enforcement documented in defect matrix (cross-row balance, SoD actor comparison where nullable, cap ceilings downward-only).
ALTER TABLE `two_factor_settings` ADD CONSTRAINT `chk_2fa_failed_attempts` CHECK (failed_attempt_count >= 0);
ALTER TABLE `pos_terminals` ADD CONSTRAINT `chk_pos_offline_caps` CHECK ((offline_max_hours IS NULL OR offline_max_hours <= 12) AND (offline_queued_value_cap IS NULL OR offline_queued_value_cap <= 200000) AND (offline_queued_count_cap IS NULL OR offline_queued_count_cap <= 500) AND (offline_per_transaction_cap IS NULL OR offline_per_transaction_cap <= 50000));
ALTER TABLE `return_requests` ADD CONSTRAINT `chk_return_window` CHECK (applied_return_window_days IS NULL OR applied_return_window_days > 0);
ALTER TABLE `settlement_lines` ADD CONSTRAINT `chk_settlement_held` CHECK (held_amount >= 0);
ALTER TABLE `backups` ADD CONSTRAINT `chk_backup_retention` CHECK (retention_policy_years IS NULL OR retention_policy_years >= 5);


-- ============================================================
-- FINAL TENANT / FINANCIAL INTEGRITY HARDENING (2026-12-21)
-- Composite keys bind tenant-scoped rows to same-business parents.
-- ============================================================
ALTER TABLE `posting_rules` ADD UNIQUE KEY `uk_posting_rules_id_business` (`id`,`business_id`);
ALTER TABLE `financial_statement_snapshots` ADD UNIQUE KEY `uk_financial_statement_snapshots_id_business` (`id`,`business_id`);
ALTER TABLE `two_factor_settings` ADD UNIQUE KEY `uk_two_factor_settings_id_user` (`id`,`user_id`);
ALTER TABLE `posting_rule_lines` ADD COLUMN `business_id` BIGINT NULL AFTER `posting_rule_id`;
ALTER TABLE `financial_statement_lines` ADD COLUMN `business_id` BIGINT NOT NULL AFTER `snapshot_id`;
ALTER TABLE `settlement_lines` ADD COLUMN `business_id` BIGINT NULL AFTER `business_settlement_id`;
ALTER TABLE `settlement_lines` ADD UNIQUE KEY `uk_settlement_lines_id_business` (`id`,`business_id`);
ALTER TABLE `posting_rule_lines` ADD KEY `idx_posting_rule_lines_posting_rule_business` (`posting_rule_id`,`business_id`), ADD KEY `idx_posting_rule_lines_account_business` (`account_id`,`business_id`);
ALTER TABLE `financial_statement_lines` ADD KEY `idx_financial_statement_lines_snapshot_business` (`snapshot_id`,`business_id`), ADD KEY `idx_financial_statement_lines_account_business` (`account_id`,`business_id`);
ALTER TABLE `settlement_lines` ADD KEY `idx_settlement_lines_business_settlement_business` (`business_settlement_id`,`business_id`);
ALTER TABLE `settlement_line_disputes` ADD KEY `idx_settlement_line_disputes_line_business` (`settlement_line_id`,`business_id`), ADD KEY `idx_settlement_line_disputes_settlement_business` (`business_settlement_id`,`business_id`);
ALTER TABLE `journal_lines` ADD KEY `idx_journal_lines_entry_business` (`journal_entry_id`,`business_id`), ADD KEY `idx_journal_lines_account_business` (`account_id`,`business_id`);
ALTER TABLE `journal_entries` ADD KEY `idx_journal_entries_period_business` (`accounting_period_id`,`business_id`), ADD KEY `idx_journal_entries_location_business` (`location_id`,`business_id`);
ALTER TABLE `financial_statement_snapshots` ADD KEY `idx_financial_statement_snapshots_period_business` (`accounting_period_id`,`business_id`);
ALTER TABLE `two_factor_recovery_codes` ADD KEY `idx_two_factor_recovery_codes_setting_user` (`two_factor_setting_id`,`user_id`);
ALTER TABLE `support_access_grants` ADD KEY `idx_support_access_grants_location_business` (`location_id`,`business_id`);
ALTER TABLE `chart_of_accounts` ADD KEY `idx_chart_of_accounts_parent_business` (`parent_account_id`,`business_id`);
ALTER TABLE `business_orders` ADD KEY `idx_business_orders_location_business` (`location_id`,`business_id`);
ALTER TABLE `financial_reconciliations` ADD KEY `idx_financial_reconciliations_location_business` (`location_id`,`business_id`);
ALTER TABLE `goods_receipts` ADD KEY `idx_goods_receipts_location_business` (`location_id`,`business_id`);
ALTER TABLE `operating_expenses` ADD KEY `idx_operating_expenses_location_business` (`location_id`,`business_id`);
ALTER TABLE `promotional_expenses` ADD KEY `idx_promotional_expenses_location_business` (`location_id`,`business_id`);
ALTER TABLE `purchase_bills` ADD KEY `idx_purchase_bills_location_business` (`location_id`,`business_id`);
ALTER TABLE `purchase_orders` ADD KEY `idx_purchase_orders_location_business` (`location_id`,`business_id`);
ALTER TABLE `supplier_returns` ADD KEY `idx_supplier_returns_location_business` (`location_id`,`business_id`);
ALTER TABLE `business_orders` ADD UNIQUE KEY `uk_business_orders_id_business` (`id`,`business_id`);
ALTER TABLE `goods_receipts` ADD UNIQUE KEY `uk_goods_receipts_id_business` (`id`,`business_id`);
ALTER TABLE `products` ADD UNIQUE KEY `uk_products_id_business` (`id`,`business_id`);
ALTER TABLE `purchase_orders` ADD UNIQUE KEY `uk_purchase_orders_id_business` (`id`,`business_id`);
ALTER TABLE `staff_salary_payments` ADD UNIQUE KEY `uk_staff_salary_payments_id_business` (`id`,`business_id`);
ALTER TABLE `suppliers` ADD UNIQUE KEY `uk_suppliers_id_business` (`id`,`business_id`);
ALTER TABLE `chart_of_accounts` ADD CONSTRAINT `fk_coa_parent_same_business` FOREIGN KEY (`parent_account_id`, `business_id`) REFERENCES `chart_of_accounts` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rule_lines` ADD CONSTRAINT `fk_posting_rule_lines_rule_same_business` FOREIGN KEY (`posting_rule_id`, `business_id`) REFERENCES `posting_rules` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rule_lines` ADD CONSTRAINT `fk_posting_rule_lines_account_same_business` FOREIGN KEY (`account_id`, `business_id`) REFERENCES `chart_of_accounts` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_period_same_business` FOREIGN KEY (`accounting_period_id`, `business_id`) REFERENCES `accounting_periods` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_location_same_business` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_entry_same_business` FOREIGN KEY (`journal_entry_id`, `business_id`) REFERENCES `journal_entries` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_account_same_business` FOREIGN KEY (`account_id`, `business_id`) REFERENCES `chart_of_accounts` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_snapshots_period_same_business` FOREIGN KEY (`accounting_period_id`, `business_id`) REFERENCES `accounting_periods` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_lines` ADD CONSTRAINT `fk_financial_lines_snapshot_same_business` FOREIGN KEY (`snapshot_id`, `business_id`) REFERENCES `financial_statement_snapshots` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_lines` ADD CONSTRAINT `fk_financial_lines_account_same_business` FOREIGN KEY (`account_id`, `business_id`) REFERENCES `chart_of_accounts` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `two_factor_recovery_codes` ADD CONSTRAINT `fk_recovery_codes_setting_same_user` FOREIGN KEY (`two_factor_setting_id`, `user_id`) REFERENCES `two_factor_settings` (`id`, `user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `support_access_grants` ADD CONSTRAINT `fk_support_grants_location_same_business` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_lines` ADD CONSTRAINT `fk_settlement_lines_business_settlement_same_business` FOREIGN KEY (`business_settlement_id`, `business_id`) REFERENCES `business_settlements` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_disputes_line_same_business` FOREIGN KEY (`settlement_line_id`, `business_id`) REFERENCES `settlement_lines` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `settlement_line_disputes` ADD CONSTRAINT `fk_settlement_disputes_settlement_same_business` FOREIGN KEY (`business_settlement_id`, `business_id`) REFERENCES `business_settlements` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_settlements` ADD CONSTRAINT `fk_business_settlements_location_same_business` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_reconciliations` ADD CONSTRAINT `fk_financial_reconciliations_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `operating_expenses` ADD CONSTRAINT `fk_operating_expenses_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `promotional_expenses` ADD CONSTRAINT `fk_promotional_expenses_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_returns` ADD CONSTRAINT `fk_supplier_returns_location_same_business` FOREIGN KEY (`location_id`,`business_id`) REFERENCES `locations` (`id`,`business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `posting_rule_lines` ADD CONSTRAINT `chk_posting_rule_lines_account_requires_business` CHECK (`account_id` IS NULL OR `business_id` IS NOT NULL);
ALTER TABLE `settlement_lines` ADD CONSTRAINT `chk_settlement_lines_business_scope` CHECK (`business_settlement_id` IS NULL OR `business_id` IS NOT NULL);
ALTER TABLE `business_orders` ADD KEY `idx_fk_business_orders_fulfilment_location_same_business_support` (`fulfilment_location_id`, `business_id`);
ALTER TABLE `goods_receipts` ADD KEY `idx_fk_goods_receipts_purchase_order_same_business_support` (`purchase_order_id`, `business_id`);
ALTER TABLE `goods_receipts` ADD KEY `idx_fk_goods_receipts_supplier_same_business_support` (`supplier_id`, `business_id`);
ALTER TABLE `product_discounts` ADD KEY `idx_fk_product_discounts_location_same_business_support` (`location_id`, `business_id`);
ALTER TABLE `product_discounts` ADD KEY `idx_fk_product_discounts_product_same_business_support` (`product_id`, `business_id`);
ALTER TABLE `promotional_expenses` ADD KEY `idx_fk_promotional_expenses_order_same_business_support` (`business_order_id`, `business_id`);
ALTER TABLE `purchase_bills` ADD KEY `idx_fk_purchase_bills_goods_receipt_same_business_support` (`goods_receipt_id`, `business_id`);
ALTER TABLE `purchase_bills` ADD KEY `idx_fk_purchase_bills_supplier_same_business_support` (`supplier_id`, `business_id`);
ALTER TABLE `purchase_orders` ADD KEY `idx_fk_purchase_orders_supplier_same_business_support` (`supplier_id`, `business_id`);
ALTER TABLE `staff_incentives` ADD KEY `idx_fk_staff_incentives_salary_payment_same_business_support` (`salary_payment_id`, `business_id`);
ALTER TABLE `supplier_payments` ADD KEY `idx_fk_supplier_payments_supplier_same_business_support` (`supplier_id`, `business_id`);
ALTER TABLE `supplier_returns` ADD KEY `idx_fk_supplier_returns_supplier_same_business_support` (`supplier_id`, `business_id`);
ALTER TABLE `journal_entries` ADD KEY `idx_fk_journal_entries_reversal_same_business_support` (`reversal_of_entry_id`, `business_id`);
ALTER TABLE `journal_lines` ADD KEY `idx_fk_journal_lines_location_same_business_support` (`location_id`, `business_id`);
ALTER TABLE `financial_statement_snapshots` ADD KEY `idx_fk_financial_snapshots_supersedes_same_business_support` (`supersedes_snapshot_id`, `business_id`);
ALTER TABLE `business_orders` ADD CONSTRAINT `fk_business_orders_fulfilment_location_same_business` FOREIGN KEY (`fulfilment_location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_purchase_order_same_business` FOREIGN KEY (`purchase_order_id`, `business_id`) REFERENCES `purchase_orders` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `goods_receipts` ADD CONSTRAINT `fk_goods_receipts_supplier_same_business` FOREIGN KEY (`supplier_id`, `business_id`) REFERENCES `suppliers` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_location_same_business` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `product_discounts` ADD CONSTRAINT `fk_product_discounts_product_same_business` FOREIGN KEY (`product_id`, `business_id`) REFERENCES `products` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `promotional_expenses` ADD CONSTRAINT `fk_promotional_expenses_order_same_business` FOREIGN KEY (`business_order_id`, `business_id`) REFERENCES `business_orders` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_goods_receipt_same_business` FOREIGN KEY (`goods_receipt_id`, `business_id`) REFERENCES `goods_receipts` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_bills` ADD CONSTRAINT `fk_purchase_bills_supplier_same_business` FOREIGN KEY (`supplier_id`, `business_id`) REFERENCES `suppliers` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `purchase_orders` ADD CONSTRAINT `fk_purchase_orders_supplier_same_business` FOREIGN KEY (`supplier_id`, `business_id`) REFERENCES `suppliers` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `staff_incentives` ADD CONSTRAINT `fk_staff_incentives_salary_payment_same_business` FOREIGN KEY (`salary_payment_id`, `business_id`) REFERENCES `staff_salary_payments` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_payments` ADD CONSTRAINT `fk_supplier_payments_supplier_same_business` FOREIGN KEY (`supplier_id`, `business_id`) REFERENCES `suppliers` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `supplier_returns` ADD CONSTRAINT `fk_supplier_returns_supplier_same_business` FOREIGN KEY (`supplier_id`, `business_id`) REFERENCES `suppliers` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_entries` ADD CONSTRAINT `fk_journal_entries_reversal_same_business` FOREIGN KEY (`reversal_of_entry_id`, `business_id`) REFERENCES `journal_entries` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `journal_lines` ADD CONSTRAINT `fk_journal_lines_location_same_business` FOREIGN KEY (`location_id`, `business_id`) REFERENCES `locations` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE `financial_statement_snapshots` ADD CONSTRAINT `fk_financial_snapshots_supersedes_same_business` FOREIGN KEY (`supersedes_snapshot_id`, `business_id`) REFERENCES `financial_statement_snapshots` (`id`, `business_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

SET FOREIGN_KEY_CHECKS=1;
