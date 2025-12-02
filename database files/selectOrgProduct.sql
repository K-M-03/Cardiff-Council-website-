SELECT * FROM orgProduct WHERE orgProduct.ProdID IN
(SELECT ProdID FROM orgResource WHERE orgResource.Resource = 'Media');