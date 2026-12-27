 // Declare variables using an explicit type
string favoriteFood = "Pizza";
int slicesEaten = 3;
bool isHungry = true;

 // Declare a variable using var
var favoriteColor = "Blue";

 // Display the values of your variables
Console.WriteLine($"Favorite Food: {favoriteFood}");
Console.WriteLine($"Slices Eaten: {slicesEaten}");
Console.WriteLine($"Is hungry? {isHungry}");
Console.WriteLine($"Favorite Color: {favoriteColor}");

 // Reassign a variable to a new value
 Console.WriteLine($"Slices eaten before reassignment: {slicesEaten}");
 slicesEaten = 5;
 Console.WriteLine($"Slices eaten after reassignment: {slicesEaten}");