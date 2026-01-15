const { default: mongoose } = require("mongoose");


const errorHandler = (error,res , status) => {
    console.log(error);

    return res.status(status).json("Somthing went wrong");
}

module.exports = errorHandler ;



