const form = document.getElementById("donation-form");
const photoInput = document.getElementById("garment-photo");
const photoPreview = document.getElementById("photo-preview");
const previewImg = document.getElementById("preview-img");
const garmentsGrid = document.getElementById("garments-grid");

const STORAGE_KEY = "dona_ropa_prendas_v1";
let currentPhotoDataUrl = "";

function loadGarments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveGarments(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderGarments() {
  const items = loadGarments();
  garmentsGrid.innerHTML = "";

  if (items.length === 0) {
    garmentsGrid.innerHTML = `
      <div class="empty-state">
        Aún no hay prendas publicadas. ¡Sube la foto de una prenda para empezar!
      </div>
    `;
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "garment-card";

    const img = document.createElement("img");
    img.src = item.photo;
    img.alt = item.name;

    const body = document.createElement("div");
    body.className = "garment-body";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const meta = document.createElement("p");
    meta.className = "garment-meta";
    meta.textContent = `Talla: ${item.size} · Estado: ${item.condition}`;

    const desc = document.createElement("p");
    desc.textContent = item.description;

    body.append(title, meta, desc);
    card.append(img, body);
    garmentsGrid.appendChild(card);
  });
}

photoInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    currentPhotoDataUrl = "";
    photoPreview.classList.add("hidden");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    currentPhotoDataUrl = reader.result;
    previewImg.src = currentPhotoDataUrl;
    photoPreview.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!currentPhotoDataUrl) return;

  const newGarment = {
    name: document.getElementById("garment-name").value.trim(),
    size: document.getElementById("garment-size").value,
    condition: document.getElementById("garment-condition").value,
    description: document.getElementById("garment-desc").value.trim(),
    photo: currentPhotoDataUrl,
  };

  const items = loadGarments();
  items.unshift(newGarment);
  saveGarments(items);

  form.reset();
  currentPhotoDataUrl = "";
  photoPreview.classList.add("hidden");
  renderGarments();
});

renderGarments();
