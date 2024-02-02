/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {

    return knex.schema
        .createTable('swiftvan_vehicle_infos', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('vehicle_image', 100).notNullable();
            table.string('vehicle_name', 50).notNullable();
            table.text('vehicle_description').notNullable();
            table.boolean('is_active').defaultTo(1).comment("1: yes, 0: no");
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(null);
        })
  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('swiftvan_vehicle_infos');

  
};
