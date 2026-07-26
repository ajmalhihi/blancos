from rest_framework import serializers
from .models import User, Sneaker, Order, OrderItem, Cart, CartItem

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'name', 'location', 'role', 'date_joined']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['email', 'name', 'location', 'password', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            name=validated_data['name'],
            password=validated_data['password'],
            role=validated_data.get('role', 'USER'),
            location=validated_data.get('location', '')
        )
        return user

class ProfileUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True, min_length=6)

    class Meta:
        model = User
        fields = ['name', 'location', 'password']

    def update(self, instance, validated_data):
        instance.name = validated_data.get('name', instance.name)
        instance.location = validated_data.get('location', instance.location)
        password = validated_data.get('password')
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class SneakerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sneaker
        fields = '__all__'

class CartItemSerializer(serializers.ModelSerializer):
    sneaker = SneakerSerializer(read_only=True)
    sneaker_id = serializers.PrimaryKeyRelatedField(
        queryset=Sneaker.objects.all(), source='sneaker', write_only=True
    )

    class Meta:
        model = CartItem
        fields = ['id', 'sneaker', 'sneaker_id', 'size', 'quantity']

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_price', 'created_at']

    def get_total_price(self, obj):
        total = 0
        for item in obj.items.all():
            total += item.sneaker.price * item.quantity
        return total

class OrderItemSerializer(serializers.ModelSerializer):
    sneaker = SneakerSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'sneaker', 'size', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'user', 'total_price', 'status', 'address', 'items', 'created_at']
