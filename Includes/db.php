<?php 

//      $con = mysqli_connect("localhost","root","","impulse101");
    
     // if (mysqli_connect_errno()) {
          //    echo "Failed to connect to MySql " . mysqli_connect_error();
     // } 

      $con = mysqli_connect("localhost", "root", "", "impulse101", 3308);
      
      if (!$con) {
          die("Connection failed: " . mysqli_connect_error());
      }
      ?>
      