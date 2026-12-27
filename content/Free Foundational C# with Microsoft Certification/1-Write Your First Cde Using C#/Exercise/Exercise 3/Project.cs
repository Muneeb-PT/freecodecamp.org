 // Collect the bill amount and tip percentage
decimal bilAmount = 45.50m;
decimal tipPercentage = 18.0m;

 // Display the entered values
Console.WriteLine("Bill details:");
Console.WriteLine($" Bill Amount: ${bilAmount}");
Console.WriteLine($" Tip Percentage: {tipPercentage}%");

 // Calculate the tip and total
decimal tipAmount = bilAmount * (tipPercentage / 100);
decimal totalAmount = bilAmount + tipAmount;

 // Display the results
 Console.WriteLine($"\nTip Amount: ${tipAmount}");
 Console.WriteLine($"Total Amount: ${totalAmount}");