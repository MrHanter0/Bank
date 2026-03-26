//Точка входа
const express = require('express');
const cors = require('cors');
const { sequelize, relations } = require('./src/database/config');

const { User } = require("./src/database/models/User");
const { Appointment } = require("./src/database/models/Appointment");
const { Product } = require("./src/database/models/Product");
const { Employee } = require("./src/database/models/Employee");
const { UserProduct } = require("./src/database/models/UserProduct");
const { Credit } = require("./src/database/models/Credit");  

const userRoutes = require('./src/routes/users');
const employeeRoutes = require('./src/routes/employees');
const productRoutes = require('./src/routes/products');
const appointmentRoutes = require('./src/routes/appointments');
const userProductsRoutes = require('./src/routes/userProducts');
const securityRoutes = require('./src/routes/security');  

const app = express();
app.use(cors({
  origin: 'http://localhost:3000', // Порт React по умолчанию
  credentials: true
}));
const PORT = 3030;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Роуты
app.use('/users', userRoutes);
app.use('/employees', employeeRoutes);
app.use('/products', productRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/', userProductsRoutes);
app.use('/security', securityRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Запуск успешен' });
});

async function startServer() {
    try {
        relations({ User, Appointment, Employee, Product, UserProduct, Credit });  
        await sequelize.authenticate();
        console.log('База данных подключена');

        await sequelize.sync({ alter: true });

        app.listen(PORT, () => {
            console.log(`Сервер запущен на порту ${PORT}`);
        });
    } catch (error) {
        console.error('Старт провален:', error);
    }
}

startServer();