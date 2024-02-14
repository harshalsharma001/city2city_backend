/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable('c2c_user_vehicles', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('user_id', 11).comment("FK->c2c_users.id").defaultTo(null);
        table.foreign('user_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('licence_plate_number', 50).defaultTo(null);
        table.integer('vehicle_type_id', 11).comment("FK->c2c_vehicle_infos.id").defaultTo(null);
        table.foreign('vehicle_type_id').references('id').inTable('c2c_vehicle_infos').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('colour_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
        table.foreign('colour_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
        table.specificType('year', 'year');
        table.string('vehicle_image', 100).defaultTo(null);
        table.string('vehicle_description', 300).defaultTo(null);
        table.boolean('is_active').defaultTo(1).comment("0:no, 1:yes");
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.datetime('updated_at').defaultTo(null);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('c2c_user_vehicles');

};
