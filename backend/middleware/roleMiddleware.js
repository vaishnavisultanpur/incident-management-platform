
const roleMiddleware = (
  roles
) => {

  return (
    req,
    res,
    next
  ) => {

    try {

      const userRole =
        req.user.role;

      if (
        !roles.includes(userRole)
      ) {

        return res.status(403).json({

          success: false,

          message:
            "Access denied"
        });
      }

      next();

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          "Role validation failed"
      });
    }
  };
};

module.exports =
  roleMiddleware;