/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('c2c_driver_price_settings', function(table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('driver_id', 11).comment("FK->c2c_users.id");
        table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('vehicle_type_id', 11).comment("FK->c2c_vehicle_infos.id").defaultTo(null);
        table.foreign('vehicle_type_id').references('id').inTable('c2c_vehicle_infos').onDelete('CASCADE').onUpdate('NO ACTION');
        table.enum('price_type', ['miles_before_running_mileage', 'arrvival_running_milleage', 'milleage', 'out_of_hours_charge', 'stoppage', 'no_help_required', 'driver_assistance', 'driver_helper', 'driver_2_helper', 'stair_charge', 'packing_price']).notNullable().comment('miles_before_running_mileage', 'arrvival_running_milleage', 'milleage', 'out_of_hours_charge', 'stoppage', 'no_help_required', 'driver_assistance', 'driver_helper', 'driver_2_helper', 'stair_charge', 'packing_price');
        table.decimal('price_value').notNullable();
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.dateTime("updated_at").nullable();
  }) 
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('c2c_driver_price_settings');
};
