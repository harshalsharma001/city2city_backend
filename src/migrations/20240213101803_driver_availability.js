/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('c2c_driver_availability', function(table) {
        table.increments('id').comment('primary key');
        table
        .integer("driver_id", 11)
        .unsigned()
        .notNullable()
        .references("c2c_users.id")
        .onDelete("CASCADE")
        .comment("FK->c2c_users.id");
        table.enum('days', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).notNullable().comment('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
        table.time('start_time').nullable();
        table.time('end_time').nullable();
        table.boolean('is_available').defaultTo('1').comment("0:no, 1:yes");
        table.dateTime("created_at").notNullable();
        table.dateTime("updated_at").nullable();
    })
  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('c2c_driver_availability');
};
