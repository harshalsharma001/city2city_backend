exports.up = function (knex) {
  return knex.schema.raw(`
      CREATE TRIGGER insert_services_after_user_insert
      AFTER INSERT ON c2c_users
      FOR EACH ROW
      BEGIN
        IF NEW.user_role = 'driver' THEN
          INSERT INTO c2c_driver_services (driver_id, category_id, status, service_type, service_enable, created_at, updated_at)
          VALUES 
            (NEW.id, NULL, 'pending', 'no_help_required', '1', current_timestamp(), NULL), 
            (NEW.id, NULL, 'pending', 'driver_helper', '1', current_timestamp(), NULL), 
            (NEW.id, NULL, 'pending', 'driver_assistance', '1', current_timestamp(), NULL), 
            (NEW.id, NULL, 'pending', 'driver_2_helper', '1', current_timestamp(), NULL), 
            (NEW.id, NULL, 'pending', 'packing', '1', current_timestamp(), NULL);
        END IF;
      END;
    `);
};

exports.down = function (knex) {
  return knex.schema.raw(`DROP TRIGGER IF EXISTS insert_services_after_user_insert`);
};
