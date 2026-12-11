(() => {
  const original = document.querySelector("body > .wrap");
  let copy = null;

  function printValue(text, multiline) {
    const element = document.createElement("div");
    element.className = multiline ? "print-value print-note" : "print-value";
    element.textContent = text;
    return element;
  }

  function clearPrintCopy() {
    copy?.remove();
    copy = null;
  }

  function preparePrint() {
    clearPrintCopy();
    copy = original.cloneNode(true);
    copy.classList.add("history-print");
    const fields = "input, select, textarea";
    const originals = original.querySelectorAll(fields);
    copy.querySelectorAll(fields).forEach((target, index) => {
      const source = originals[index];
      if (source.type === "checkbox" || source.type === "radio") {
        const chip = target.closest(".chip");
        if (chip && !source.checked) chip.remove();
        else target.remove();
        return;
      }

      let value = source.value.trim();
      if (source.id === "firmasSeleccionadas") {
        value = Array.from(original.querySelectorAll(".firmaCheck:checked"), (item) => item.value).join("\n");
      } else if (source.id === "fum" && original.querySelector("#fumText").value.trim()) {
        target.remove();
        return;
      } else if (source.type === "date" && value) {
        value = value.split("-").reverse().join("/");
      }
      if (source.tagName === "SELECT" && value) value = source.selectedOptions[0]?.textContent.trim() || value;
      if (value) {
        const multiline = source.tagName === "TEXTAREA" && (value.length > 350 || value.split("\n").length > 5);
        target.replaceWith(printValue(value, multiline));
      } else {
        target.remove();
      }
    });

    copy.querySelectorAll("nav, footer, script, .hidden, #indice, #checklist, #firmasDropdownBtn, #firmasDropdownMenu")
      .forEach((element) => element.remove());
    copy.querySelectorAll(".chips").forEach((group) => {
      if (group.querySelector(".chip")) return;
      if (group.previousElementSibling?.tagName === "H3") group.previousElementSibling.remove();
      group.remove();
    });
    copy.querySelectorAll(".field, .row, .row3, .row-gpc, .fum-wrap").forEach((element) => {
      if (!element.querySelector(".print-value, .chip")) element.remove();
    });
    copy.querySelectorAll("section.card").forEach((section) => {
      if (!section.querySelector(".print-value, .chip") && section.id !== "formato") section.remove();
    });
    copy.querySelectorAll(".divider").forEach((divider) => {
      const neighbors = [divider.previousElementSibling, divider.nextElementSibling];
      if (!neighbors.every((element) => element?.querySelector(".print-value, .chip"))) divider.remove();
    });
    copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));

    const title = document.createElement("h1");
    title.textContent = "Historia clínica";
    copy.querySelector(".brand .name").prepend(title);
    document.body.appendChild(copy);
  }

  window.addEventListener("beforeprint", preparePrint);
  window.addEventListener("afterprint", clearPrintCopy);
  document.querySelector("#printHistory").addEventListener("click", () => window.print());
})();
