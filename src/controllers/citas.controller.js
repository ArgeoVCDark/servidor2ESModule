/* //Archivo 2: src/controllers/citas.controller.js (El Cerebro / Lógica)
//​Aquí es donde te toca escribir las consultas SQL y la lógica de los req y res.
//Te dejo la estructura vacía para que la completes:
export const obtenerCitas = (pool) => async (req, res) => {
    const [citas] = await pool.query(`SELECT * FROM citas`);
    res.status(200).json({
        ok: true,
        datos: citas
    });
};
export const crearCita =(pool)=> async (req, res) => {
    const { nombre, telefono, email, servicio, falla } = req.bdy;
    const querySql = `INSERT INTO citas (nombre, telefono, email, servicio, falla) VALUES  (?, ?, ?, ?, ?)`;
    const [resultado] = await pool.query(querySql, [
        nombre,
        telefono,
        email,
        servicio,
        falla
    ]);

    res.status(201).json({
        ok: true,
        id_cita: resultado.insertId
    });
};
export const obtenerCitaId = async (req, res) => {
    const { id } = req.params;
    const querySql = `SELECT *  FROM citas WHERE id=?`;
    const [resultado] = await pool.query(querySql, [id]);

    if (resultado.length === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `cita cno encontrada con el id: ${id}.`
        });
    }
    res.status(200).json({
        ok: true,
        datos: resultado[0]
    });
};
export const actualizarCita = (pool)=> async (req, res) => {
    const { id } = req.params;
    const datosRecibidos = req.body;
    if (Object.keys(datosRecibidos) === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `Se debe proporcionar almenos un campo para actualizar`
        });
    }

    const llave = Object.keys(datosRecibidos);
    const fragmento = llave.map(nombreColuna => `${nombreColuna}=?`).json(",");
    const valor = Object.values(datosRecibidos);
    const querySql = `UPDATE citas SET ${fragmento} WHERE id=?`;
    const [resultado] = await pool.query(querySql, [fragmento, id]);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `cita no encontrada con el id: ${id} proporcionado.`
        });
    }
    res.status(200).json({
        ok: true,
        mensaje: `cita actualizada con exito`
    });
};
export const eliminarCita = (pool)=> async (req, res) => {
    const { id } = req.params;
    const [resultado] = await pool.query(`DELETE FROM citas WHEE id=?`, [id]);
    if (resultado.affectedRows === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `cita no encontrada con el Id: ${id} proporcionado.`
        });
    }
    res.status(202).json({
        ok: true,
        mensaje: `Cita eliminada con exito.`
    });
};
 */

/*Solo contiene la logica de cada endpoint*/

const COLUMNAS_PERMITIDAS = [
    "id_vehiculo",
    "id_creado_por",
    "id_empleado",
    "fecha_cita",
    "estado",
    "observaciones_tecnicas"
];

export const obtenerCitas = pool => async (req, res) => {
    const [citas] = await pool.query("SELECT * FROM citas");
    return res.status(200).json({
        ok: true,
        datos: citas
    });
};

export const crearCita = pool => async (req, res) => {
    const {
        id_vehiculo,
        id_creado_por,
        id_empleado,
        fecha_cita,
        estado,
        observaciones_tecnicas
    } = req.body;
    const querySql =
        "INSERT INTO citas (id_vehiculo, id_creado_por, id_empleado, fecha_cita, estado, observaciones_tecnicas) VALUES (?, ?, ?, ?, ?, ?)";
    const [resultado] = await pool.query(querySql, [
        id_vehiculo,
        id_creado_por,
        id_empleado,
        fecha_cita,
        estado,
        observaciones_tecnicas
    ]);

    return res.status(201).json({
        ok: true,
        id_cita: resultado.insertId
    });
};

export const obtenerCitaId = pool => async (req, res) => {
    const { id } = req.params;
    const querySql = "SELECT * FROM citas WHERE id_cita = ?";
    const [resultado] = await pool.query(querySql, [id]);

    if (resultado.length === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `No se encontró ninguna cita con el ID: ${id} proporcionado.`
        });
    }

    return res.status(200).json({
        ok: true,
        datos: resultado[0]
    });
};

export const actualizarCitaFull = pool => async (req, res) => {
    const { id } = req.params;
    const {
        id_vehiculo,
        id_creado_por,
        id_empleado,
        fecha_cita,
        estado,
        observaciones_tecnicas
    } = req.body;
    const querySql =
        "UPDATE citas SET id_vehiculo = ?, id_creado_por = ?, id_empleado = ?, fecha_cita = ?, estado = ?, observaciones_tecnicas = ? WHERE id_cita = ?";
    const [resultado] = await pool.query(querySql, [
        id_vehiculo,
        id_creado_por,
        id_empleado,
        fecha_cita,
        estado,
        observaciones_tecnicas,
        id
    ]);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: `Cita no actualizada, no se encontró ID: ${id}`
        });
    }

    return res.status(200).json({
        ok: true,
        mensaje: "Cita actualizada con éxito"
    });
};

export const actualizarCita = pool => async (req, res) => {
    const { id } = req.params;
    const datosRecibidos = req.body ?? {};
    const llaves = Object.keys(datosRecibidos).filter(col =>
        COLUMNAS_PERMITIDAS.includes(col)
    );

    if (llaves.length === 0) {
        return res.status(400).json({
            ok: false,
            mensaje: "Se necesita al menos un campo válido para actualizar."
        });
    }

    const fragmento = llaves
        .map(nombreColumna => `${nombreColumna} = ?`)
        .join(", ");
    const valores = llaves.map(nombreColumna => datosRecibidos[nombreColumna]);
    const querySql = `UPDATE citas SET ${fragmento} WHERE id_cita = ?`;
    const [resultado] = await pool.query(querySql, [...valores, id]);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: "Actualización no exitosa"
        });
    }

    return res.status(200).json({
        ok: true,
        mensaje: "Actualización exitosa"
    });
};

export const eliminarCita = pool => async (req, res) => {
    const { id } = req.params;
    const [resultado] = await pool.query(
        "DELETE FROM citas WHERE id_cita = ?",
        [id]
    );

    if (resultado.affectedRows === 0) {
        return res.status(404).json({
            ok: false,
            mensaje: "Cita no eliminada"
        });
    }

    return res.status(200).json({
        ok: true,
        mensaje: "Cita eliminada con éxito"
    });
};
