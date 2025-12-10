// Delete Resource
async function deleteResource(id) {
    //confirms the suer does want to delete the resource from the table
    if (!confirm("Are you sure you want to delete this resource?")) return;
    try {
        //sends a delete request to delete the resource
        const res = await fetch(`/api/resource/${id}`, { method: "DELETE" });
        const result = await res.json();
        //alerts the user of the deletion
        alert(result.message || result.error);
        //updates new tabke without deleted resoruce in it
        searchResources();
    } catch (err) {
        console.error(err);
    }
}