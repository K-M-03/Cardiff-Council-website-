// Delete Resource
async function deleteResource(id) {
    if (!confirm("Are you sure you want to delete this resource?")) return;

    try {
        const res = await fetch(`/api/resource/${id}`, { method: "DELETE" });
        const result = await res.json();
        alert(result.message || result.error);
        searchResources();
    } catch (err) {
        console.error(err);
    }
}
