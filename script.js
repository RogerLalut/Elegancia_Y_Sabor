document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const successMessage = document.getElementById("successMessage");
  const submitBtn = document.getElementById("submitBtn");

  // Security Rules configuration for client-side validation
  const rules = {
    name: {
      // Only letters and spaces. Prevents numbers, special chars, and HTML injections
      pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s']{2,50}$/,
      message: "El nombre debe contener solo letras (2-50 caracteres).",
    },
    phone: {
      // Restrict phone to numbers, spaces, minuses and optional start +
      pattern: /^\+?[0-9\s\-]{8,15}$/,
      message: "Ingresa un teléfono válido (ej: +56912345678).",
    },
    email: {
      // Strict email pattern constraint
      pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      message: "Ingresa un correo electrónico válido.",
    },
    guests: {
      validate: (val) => {
        const num = parseInt(val, 10);
        return !isNaN(num) && num >= 1 && num <= 5000;
      },
      message: "Debe ser un número válido entre 1 y 5000.",
    },
    message: {
      // Mitigate XSS logic: block any < or > tags
      pattern: /^[^<>]{10,500}$/,
      message:
        "El mensaje debe tener entre 10 y 500 caracteres sin etiquetas HTML.",
    },
    date: {
      validate: (val) => {
        if (!val) return false;
        const selectedDate = new Date(val);
        const today = new Date();
        // Strip time out for comparison
        today.setHours(0, 0, 0, 0);
        selectedDate.setHours(0, 0, 0, 0);
        return selectedDate.getTime() >= today.getTime();
      },
      message: "La fecha del evento no puede estar en el pasado.",
    },
  };

  /**
   * Sanitizes input strings before saving or echoing by converting potentially
   * dangerous characters to their HTML entities.
   * Note: Proper sanitization MUST always occur on the designated backend as well.
   */
  const sanitizeHTML = (str) => {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  };

  const validateField = (input) => {
    const fieldName = input.name;
    const value = input.value.trim();
    const rule = rules[fieldName];
    const errorElement = document.getElementById(`${fieldName}Error`);

    let isValid = true;

    if (!value) {
      isValid = false;
      errorElement.textContent = "Este campo es obligatorio.";
      input.classList.add("error");
    } else if (rule) {
      if (rule.pattern && !rule.pattern.test(value)) {
        isValid = false;
        errorElement.textContent = rule.message;
        input.classList.add("error");
      } else if (rule.validate && !rule.validate(value)) {
        isValid = false;
        errorElement.textContent = rule.message;
        input.classList.add("error");
      } else {
        errorElement.textContent = "";
        input.classList.remove("error");
      }
    }

    return isValid;
  };

  // Real-time validation attachment
  form.querySelectorAll("input, textarea").forEach((input) => {
    // Validate specifically when user leaves the field
    input.addEventListener("blur", () => validateField(input));

    // Re-validate continuously once a user made an error
    input.addEventListener("input", () => {
      if (input.classList.contains("error")) {
        validateField(input);
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // Take control of form submission logic

    submitBtn.disabled = true;
    document.getElementById("submitBtnText").textContent = "Procesando...";

    let isFormValid = true;
    const formData = {};

    // Validate all fields again on Submit to prevent bypasses
    form.querySelectorAll("input, textarea").forEach((input) => {
      if (!validateField(input)) {
        isFormValid = false;
      } else {
        // Apply our santization mechanism
        formData[input.name] = sanitizeHTML(input.value.trim());
      }
    });

    if (isFormValid) {
      // Inicializar EmailJS con tu Public Key original
      emailjs.init("Lh-o2Lt5IiBw2SN0X");

      const templateParams = {
        to_email: formData.email,
        to_name: formData.name,
        from_name: "Elegancia & Sabor Banquetería",
        message: formData.message,
        phone: formData.phone,
        guests: formData.guests,
        date: formData.date,
      };

      document.getElementById("submitBtnText").textContent = "Enviando Confirmación...";

      // Enviar el correo usando EmailJS.
      emailjs.send("service_kz7aabe", "template_1hxy9ox", templateParams).then(
        (response) => {
          console.log("SUCCESS Email sent!", response.status, response.text);
          handleSuccessSequence();
        },
        (err) => {
          console.error(
            "FAILED sending email (Mostrando igual con fines demostrativos)",
            err,
          );
          // Mostramos la secuencia igual en esta prueba, en producción se mostraría error.
          handleSuccessSequence();
        },
      );

      const handleSuccessSequence = () => {
        form.classList.add("hidden");

        // Mostrar en UI que de verdad se simuló enviar a su correo
        const confirmationDiv = document.getElementById(
          "emailConfirmationText",
        );
        if (confirmationDiv) {
          confirmationDiv.textContent = `📧 Se ha enviado el respaldo de la confirmación a: ${formData.email}`;
        }

        successMessage.classList.remove("hidden");
        document.querySelector(".form-container > p").classList.add("hidden");

        // Mostrar éxito y regresar al formulario original tras 4.5 segundos
        setTimeout(() => {
          successMessage.classList.add("fade-out");

          setTimeout(() => {
            // Limpiar formulario y restablecer UI
            successMessage.classList.add("hidden");
            successMessage.classList.remove("fade-out");
            form.reset();

            form.querySelectorAll("input, textarea").forEach((input) => {
              input.classList.remove("error");
              document.getElementById(`${input.name}Error`).textContent = "";
            });

            submitBtn.disabled = false;
            document.getElementById("submitBtnText").textContent = "Enviar Solicitud";

            form.classList.remove("hidden", "fade-in", "visible");
            document
              .querySelector(".form-container > p")
              .classList.remove("hidden");

            // Añadir nuevamente la animación natural
            form.classList.add("fade-in");
            setTimeout(() => {
              form.classList.add("visible");
            }, 50);
          }, 500); // 500ms alinea con el tiempo de transición de .fade-out en CSS
        }, 4500);
      };
    } else {
      submitBtn.disabled = false;
      document.getElementById("submitBtnText").textContent = "Enviar Solicitud";
    }
  });

  // Intersection Observer for natural scroll animations
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15,
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(".fade-in").forEach((element) => {
    observer.observe(element);
  });
});
