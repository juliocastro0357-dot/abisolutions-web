(function () {
  const DESTINO_CORREO = "https://formsubmit.co/ajax/juliocastro0357@gmail.com";

  async function enviarACorreo(asunto, datos) {
    const resp = await fetch(DESTINO_CORREO, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: asunto,
        _captcha: "false",
        ...datos,
        fecha_envio: new Date().toLocaleString("es-MX", { timeZone: "America/Tijuana" })
      })
    });
    if (!resp.ok) {
      throw new Error("Error al enviar");
    }
    return resp.json();
  }

  function recolectarCampos(form, esNewsletter) {
    const datos = {};
    const campos = form.querySelectorAll("input, select, textarea");

    campos.forEach((campo, idx) => {
      const tipo = (campo.type || "").toLowerCase();
      if (tipo === "submit" || tipo === "button" || tipo === "hidden") return;

      const valor = String(campo.value || "").trim();
      if (!valor) return;

      let clave = (campo.name || campo.id || campo.placeholder || "").trim();
      if (!clave) {
        clave = tipo === "email" || esNewsletter ? "correo_newsletter" : `campo_${idx + 1}`;
      }
      datos[clave] = valor;
    });

    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput && String(emailInput.value || "").trim()) {
      datos.correo_ingresado = String(emailInput.value).trim();
    }

    return datos;
  }

  document.querySelectorAll("form").forEach((form) => {
    if (form.id === "briefForm") return;

    const esNewsletter =
      form.id === "newsletterForm" ||
      form.classList.contains("newsletter-form") ||
      (Boolean(form.querySelector('input[type="email"]')) &&
        !form.querySelector("textarea"));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      const textoOriginal = submitBtn ? submitBtn.textContent : "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando...";
      }

      const payload = recolectarCampos(form, esNewsletter);
      const correoParaAsunto = payload.correo_ingresado || payload.email || payload.correo || "";

      const asunto = esNewsletter
        ? `Newsletter AbiSolutions — ${correoParaAsunto || "Nuevo suscriptor"}`
        : `Nuevo mensaje de contacto — ${payload.nombre || payload.name || "AbiSolutions"}`;

      try {
        await enviarACorreo(asunto, {
          tipo_formulario: esNewsletter ? "newsletter" : "contacto",
          ...payload
        });
        form.reset();
        mostrarAviso(form, esNewsletter ? "¡Listo! Quedaste suscrito." : "Mensaje enviado.");
      } catch (err) {
        mostrarAviso(form, "No se pudo enviar en este momento. Intenta de nuevo.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = textoOriginal || "Enviar";
        }
      }
    });
  });

  function mostrarAviso(form, mensaje) {
    let aviso = form.nextElementSibling;
    if (!aviso || !aviso.classList.contains("form-correo-aviso")) {
      aviso = document.createElement("p");
      aviso.className = "form-correo-aviso";
      aviso.style.marginTop = "0.75rem";
      aviso.style.fontWeight = "600";
      form.insertAdjacentElement("afterend", aviso);
    }
    aviso.textContent = mensaje;
  }
})();
