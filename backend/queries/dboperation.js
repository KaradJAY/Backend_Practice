const pool = require("../db/connectionobj");

const getUsers = (request, response) => {
    pool.query("SELECT * FROM test_table ORDER BY id ASC", (error, results) => {
        if (error) {
            throw error;
        }
        response.status(200).json(results.rows);
    });
};

const saveUser = (request, response) => {
    const { name, run, country } = request.body;

    pool.query(
        "INSERT INTO test_table (name, run, country) VALUES ($1, $2, $3) RETURNING *",
        [name, run, country],
        (error, results) => {
            if (error) {
                throw error;
            }
            response.status(200).send("User added successfully!");
        },
    );
};

const deleteUser = (request, response) => {
    const id = parseInt(request.params.id);

    pool.query("DELETE FROM test_table WHERE id = $1", [id], (error, results) => {
        if (error) {
            throw error;
        }
        response.status(200).send("User deleted successfully!");
    });
}


const updateUser = (request, response) => {
    const id = parseInt(request.params.id);
    const { name, run, country } = request.body;
    pool.query(
        "UPDATE test_table SET name = $1, run = $2, country = $3 WHERE id = $4",
        [name, run, country, id],
        (error, results) => {
            if (error) {
                throw error;
            }
            response.status(200).send("User updated successfully!");
        },
    );
};


module.exports = {
    getUsers,
    saveUser,
    deleteUser,
    updateUser
};
